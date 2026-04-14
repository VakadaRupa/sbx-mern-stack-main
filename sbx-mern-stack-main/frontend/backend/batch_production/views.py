import datetime
from collections import defaultdict

from bson import ObjectId
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from utils.mongo import get_db
from .serializers import (
    BatchSerializer,
    DeviceSerializer,
    DeviceMaterialSerializer,
    LabelingSerializer,
    ObservationReportSerializer,
    PackingSerializer,
    QCApprovalSerializer,
    QuarantineSerializer,
    ReworkSerializer,
    ReleaseSerializer,
    TestSerializer,
    WarehouseSerializer,
)


# -----------------------------
# Common Helpers
# -----------------------------
def _format_mongo_doc(doc):
    if not doc:
        return doc
    doc = dict(doc)
    if '_id' in doc:
        doc['id'] = str(doc.pop('_id'))
    # Remove internal batchId references from the public API schema
    doc.pop('batchId', None)
    return doc


def _normalize_for_mongo(value):
    if isinstance(value, datetime.datetime):
        return value

    if isinstance(value, datetime.date):
        return datetime.datetime.combine(value, datetime.time.min)

    if isinstance(value, dict):
        return {k: _normalize_for_mongo(v) for k, v in value.items()}

    if isinstance(value, list):
        return [_normalize_for_mongo(v) for v in value]

    return value


def _to_object_id(value):
    if not value:
        return None
    if isinstance(value, ObjectId):
        return value
    try:
        return ObjectId(str(value))
    except Exception:
        return None


def _get_batch_by_identifier(db, batch_number=None, batch_id=None):
    # `batchId` is deprecated in the API; treat it as a batchNumber for backward compatibility.
    if not batch_number and batch_id:
        batch_number = batch_id

    if batch_number:
        return db['batches'].find_one({'batchNumber': batch_number})

    return None


def _get_device(db, device_id=None, serial=None):
    if device_id:
        return db['devices'].find_one({'deviceId': device_id})
    if serial:
        return db['devices'].find_one({'serialNumber': serial})
    return None


def _get_open_observation(db, device_id=None, issue_type=None, batch_number=None):
    query = {'status': {'$ne': 'Closed'}}
    if device_id:
        query['deviceId'] = device_id
    if issue_type:
        query['issueType'] = issue_type
    if batch_number:
        query['batchNumber'] = batch_number
    return db['observation_reports'].find_one(query)


def _has_failed_test(db, device_id, issue_type, batch_number=None):
    if not device_id or not issue_type:
        return False

    query = {
        'deviceId': device_id,
        'testCategory': issue_type,
        'testStatus': {'$in': ['Fail', 'fail', 'FAIL']},
    }
    if batch_number:
        query['batchNumber'] = batch_number

    return db['tests'].find_one(query) is not None


def _set_device_workflow_status(db, device_id, issue_type):
    if not device_id or not issue_type:
        return
    db['devices'].update_one(
        {'deviceId': device_id},
        {'$set': {'workflowStatus': f'Failed at {issue_type}'}}
    )


def _ensure_rework_record(db, device_id, batch_number, issue_type, observation_id, action=''):
    if not device_id or not observation_id:
        return

    query = {'deviceId': device_id, 'observationId': observation_id}
    existing = db['rework_records'].find_one(query)

    now = datetime.datetime.utcnow()
    payload = {
        'deviceId': device_id,
        'batchNumber': batch_number,
        'action': action or '',
        'status': 'Pending',
        'observationId': observation_id,
        'updatedAt': now,
    }

    if existing:
        db['rework_records'].update_one({'_id': existing['_id']}, {'$set': payload})
        return

    payload['createdAt'] = now
    db['rework_records'].insert_one(payload)


def _ensure_observation_from_failed_test(db, test_data):
    device_id = test_data.get('deviceId')
    batch_number = test_data.get('batchNumber')
    issue_type = test_data.get('testCategory')

    # Must have a failing test to create observation
    test_status = str(test_data.get('testStatus') or '').strip().lower()
    if test_status != 'fail':
        return

    if not device_id or not issue_type:
        return

    device = _get_device(db, device_id=device_id)
    if device and batch_number and device.get('batchNumber') and batch_number != device.get('batchNumber'):
        # Device must belong to the provided batch
        return

    issue_description = str(test_data.get('remarks') or test_data.get('testResult') or '').strip() or ''
    assigned_to = ''
    recommended_action = ''

    existing = _get_open_observation(db, device_id=device_id, issue_type=issue_type, batch_number=batch_number)

    if existing:
        # Update the existing open observation if new data is provided
        updates = {}
        if issue_description and issue_description != (existing.get('issueDescription') or ''):
            updates['issueDescription'] = issue_description
        if assigned_to and assigned_to != (existing.get('assignedTo') or ''):
            updates['assignedTo'] = assigned_to
        if recommended_action and recommended_action != (existing.get('recommendedAction') or ''):
            updates['recommendedAction'] = recommended_action

        if updates:
            updates['updatedAt'] = datetime.datetime.utcnow()
            db['observation_reports'].update_one({'_id': existing['_id']}, {'$set': updates})
        observation_id = existing.get('issueId')
    else:
        observation_id = f"OBS-{datetime.datetime.utcnow():%Y%m%d%H%M%S}-{str(ObjectId())[-6:]}"
        now = datetime.datetime.utcnow()
        observation = {
            'issueId': observation_id,
            'batchNumber': batch_number,
            'deviceId': device_id,
            'issueType': issue_type,
            'issueDescription': issue_description,
            'assignedTo': assigned_to,
            'recommendedAction': recommended_action,
            'status': 'Open',
            'createdAt': now,
            'updatedAt': now,
        }
        db['observation_reports'].insert_one(observation)

    # Ensure workflow state and rework record exists
    _set_device_workflow_status(db, device_id, issue_type)
    _ensure_rework_record(db, device_id, batch_number, issue_type, observation_id, action=recommended_action)


def _close_observation_for_issue(db, observation_id=None, device_id=None, issue_type=None):
    query = {'status': {'$ne': 'Closed'}}
    if observation_id:
        query['issueId'] = observation_id
    if device_id:
        query['deviceId'] = device_id
    if issue_type:
        query['issueType'] = issue_type

    if not query:
        return

    db['observation_reports'].update_many(query, {'$set': {'status': 'Closed', 'updatedAt': datetime.datetime.utcnow()}})


def _warehouse_summary_response(db, request):
    """Build a hierarchical warehouse summary response."""

    coll = db['warehouse_records']

    # Allow filtering by query params
    query = {}
    for param in ('warehouseId', 'warehouseType', 'batchNumber', 'deviceId', 'deviceSerial'):
        val = request.query_params.get(param)
        if val:
            query[param] = val

    records = [_format_mongo_doc(x) for x in coll.find(query).sort('_id', -1)]

    warehouse = {}
    if query.get('warehouseId'):
        warehouse['warehouseId'] = query.get('warehouseId')
    elif records:
        warehouse['warehouseId'] = records[0].get('warehouseId')

    if query.get('warehouseType'):
        warehouse['warehouseType'] = query.get('warehouseType')
    elif records:
        warehouse['warehouseType'] = records[0].get('warehouseType')

    device_ids = [r.get('deviceId') for r in records if r.get('deviceId')]
    serials = [r.get('deviceSerial') for r in records if r.get('deviceSerial')]

    device_query = []
    if device_ids:
        device_query.append({'deviceId': {'$in': device_ids}})
    if serials:
        device_query.append({'serialNumber': {'$in': serials}})

    device_docs = []
    if device_query:
        device_docs = list(db['devices'].find({'$or': device_query}))

    device_map = {}
    for d in device_docs:
        if d.get('deviceId'):
            device_map[d['deviceId']] = d
        if d.get('serialNumber'):
            device_map[d['serialNumber']] = d

    def _parse_date(value):
        if not value or not isinstance(value, str):
            return None
        try:
            if value.endswith('Z'):
                value = value[:-1] + '+00:00'
            dt = datetime.datetime.fromisoformat(value)
            if dt.tzinfo is None:
                # Treat naive dates as UTC to avoid offset-aware comparisons
                dt = dt.replace(tzinfo=datetime.timezone.utc)
            return dt
        except Exception:
            return None

    def _is_passed(status):
        if not status:
            return False
        s = str(status).strip().lower()
        return s in ('pass', 'passed', 'stored', 'dispatched')

    def _is_old(rec):
        if rec.get('exitDate'):
            return True
        entry_date = _parse_date(rec.get('entryDate'))
        if entry_date:
            now = datetime.datetime.now(datetime.timezone.utc)
            return (now - entry_date).days >= 30
        return False

    batches_map = {}
    overall_summary = {'totalDevices': 0, 'totalPassed': 0, 'totalFailed': 0}

    for r in records:
        batch_id = r.get('batchNumber') or 'UNKNOWN'
        serial = r.get('deviceSerial') or ''
        if serial and '-' in serial:
            series_code = serial.split('-', 1)[0]
        else:
            series_code = serial or ''

        device_doc = device_map.get(r.get('deviceId')) or device_map.get(serial)
        status = None
        if device_doc:
            status = device_doc.get('overallStatus') or device_doc.get('status')
        if not status:
            status = r.get('status')

        passed = _is_passed(status)

        overall_summary['totalDevices'] += 1
        if passed:
            overall_summary['totalPassed'] += 1
        else:
            overall_summary['totalFailed'] += 1

        device_entry = {
            'deviceId': r.get('deviceId'),
            'serialNumber': serial or None,
            'status': status or '',
            'isOld': _is_old(r),
        }

        batch_entry = batches_map.setdefault(batch_id, {
            'batchId': batch_id,
            'batchSummary': {'totalDevices': 0, 'passed': 0, 'failed': 0},
            'series': {},
        })

        batch_entry['batchSummary']['totalDevices'] += 1
        if passed:
            batch_entry['batchSummary']['passed'] += 1
        else:
            batch_entry['batchSummary']['failed'] += 1

        series_entry = batch_entry['series'].setdefault(series_code, {
            'seriesCode': series_code,
            'seriesSummary': {'totalDevices': 0, 'passed': 0, 'failed': 0},
            'devices': [],
        })

        series_entry['seriesSummary']['totalDevices'] += 1
        if passed:
            series_entry['seriesSummary']['passed'] += 1
        else:
            series_entry['seriesSummary']['failed'] += 1

        series_entry['devices'].append(device_entry)

    batches = []
    for b in batches_map.values():
        b['series'] = list(b['series'].values())
        batches.append(b)

    return Response({
        'success': True,
        'data': {
            'warehouse': warehouse,
            'summary': overall_summary,
            'batches': batches,
        }
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def warehouse_summary(request):
    db = get_db()
    stock_coll = db['houseStock']
    legacy_coll = db['warehouse_records']

    def _derive_series_code(rec):
        series_code = rec.get('seriesCode')
        if series_code:
            return series_code
        device_serial = rec.get('deviceSerial') or ''
        if device_serial and '-' in str(device_serial):
            return str(device_serial).split('-', 1)[0]
        return ''

    def _get_warehouse_info_for_id(warehouse_id, fallback_record=None):
        # Primary source: separate warehouse metadata collection (if present)
        warehouse_doc = None
        try:
            warehouse_doc = db['warehouses'].find_one({'warehouseId': warehouse_id})
        except Exception:
            warehouse_doc = None

        if not warehouse_doc and fallback_record:
            warehouse_doc = {}

        location_value = {}
        if warehouse_doc and warehouse_doc.get('location'):
            location_value = warehouse_doc.get('location') or {}
        elif fallback_record and fallback_record.get('location'):
            location_value = fallback_record.get('location') or {}

        return {
            'warehouseId': warehouse_id,
            'warehouseName': (
                (warehouse_doc or {}).get('warehouseName')
                or (warehouse_doc or {}).get('name')
                or (fallback_record or {}).get('warehouseName')
                or ''
            ),
            'warehouseType': (
                (warehouse_doc or {}).get('warehouseType')
                or (fallback_record or {}).get('warehouseType')
                or ''
            ),
            'location': location_value,
            'storageLocation': (
                (warehouse_doc or {}).get('storageLocation')
                or (fallback_record or {}).get('storageLocation')
                or ''
            ),
            'status': (
                (warehouse_doc or {}).get('status')
                or (fallback_record or {}).get('status')
                or ''
            ),
            'handledBy': (
                (warehouse_doc or {}).get('handledBy')
                or (fallback_record or {}).get('handledBy')
                or ''
            ),
        }

    query = {}
    if request.query_params.get('warehouseId'):
        query['warehouseId'] = request.query_params.get('warehouseId')
    if request.query_params.get('warehouseType'):
        query['warehouseType'] = request.query_params.get('warehouseType')
    if request.query_params.get('batchNumber'):
        query['batchNumber'] = request.query_params.get('batchNumber')

    stock_records = [_format_mongo_doc(x) for x in stock_coll.find(query)]
    if not stock_records:
        stock_records = [_format_mongo_doc(x) for x in legacy_coll.find(query)]

    # Build warehouseInfo from metadata (db['warehouses']) or fallback from the first stock record.
    warehouse_ids = []
    first_record_by_warehouse = {}
    for r in stock_records:
        wid = r.get('warehouseId') or 'UNKNOWN'
        if wid not in first_record_by_warehouse:
            first_record_by_warehouse[wid] = r
        if wid not in warehouse_ids:
            warehouse_ids.append(wid)

    warehouse_info = [
        _get_warehouse_info_for_id(wid, fallback_record=first_record_by_warehouse.get(wid))
        for wid in warehouse_ids
    ]

    # `/batch/warehouse/summary/` returns ONLY warehouse info.
    # Stock details are returned from `/batch/warehouse/devices/`.
    return Response({'success': True, 'data': warehouse_info})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def warehouse_devices(request):
    db = get_db()
    stock_coll = db['houseStock']
    legacy_coll = db['warehouse_records']

    def _derive_series_code(rec):
        series_code = rec.get('seriesCode')
        if series_code:
            return series_code
        device_serial = rec.get('deviceSerial') or ''
        if device_serial and '-' in str(device_serial):
            return str(device_serial).split('-', 1)[0]
        return ''

    query = {}
    if request.query_params.get('warehouseId'):
        query['warehouseId'] = request.query_params.get('warehouseId')
    if request.query_params.get('warehouseType'):
        query['warehouseType'] = request.query_params.get('warehouseType')
    if request.query_params.get('batchNumber'):
        query['batchNumber'] = request.query_params.get('batchNumber')

    records = [_format_mongo_doc(x) for x in stock_coll.find(query)]
    if not records:
        records = [_format_mongo_doc(x) for x in legacy_coll.find(query)]

    # Return stock-only payload for a specific warehouse/device view.
    stock_data = []
    for r in records:
        stock_data.append({
            'warehouseId': r.get('warehouseId'),
            'warehouseType': r.get('warehouseType'),
            'batchNumber': r.get('batchNumber'),
            'seriesCode': _derive_series_code(r),
            'deviceId': r.get('deviceId'),
            'deviceSerial': r.get('deviceSerial'),
            'status': r.get('status'),
            'isOld': bool(r.get('isOld', False)),
            'storageLocation': r.get('storageLocation'),
            'quantity': r.get('quantity'),
            'entryDate': r.get('entryDate'),
        })

    return Response({'success': True, 'data': stock_data})


# -----------------------------
# Generic CRUD View
# -----------------------------
def _create_list_create_view(collection_name, serializer_class):

    @api_view(['GET', 'POST'])
    @permission_classes([IsAuthenticated])
    def view(request):
        db = get_db()
        coll = db[collection_name]

        # ------------------ POST ------------------
        if request.method == 'POST':
            # Make a mutable copy of incoming data so we can normalize field names
            data_in = dict(request.data)


            # Allow passing a device serial number instead of deviceId
            if 'deviceId' not in data_in:
                serial_key = next(
                    (k for k in ['deviceSerial', 'deviceSerialNumber', 'serialNumber'] if k in data_in),
                    None
                )
                if serial_key:
                    serial_val = data_in.get(serial_key)
                    if serial_val:
                        device_doc = db['devices'].find_one({'serialNumber': serial_val})
                        if device_doc and device_doc.get('deviceId'):
                            data_in['deviceId'] = device_doc['deviceId']


            # Map legacy/test-friendly field names to the serializer’s schema
            if 'testEngineerName' in data_in and 'testedBy' not in data_in:
                data_in['testedBy'] = data_in.pop('testEngineerName')
            if 'testDate' in data_in and 'date' not in data_in:
                data_in['date'] = data_in.pop('testDate')
            if 'inspectorName' in data_in and 'testedBy' not in data_in:
                data_in['testedBy'] = data_in.pop('inspectorName')
            if 'inspectionDate' in data_in and 'date' not in data_in:
                data_in['date'] = data_in.pop('inspectionDate')
            if 'comments' in data_in and 'remarks' not in data_in:
                data_in['remarks'] = data_in.pop('comments')

            # Auto infer testCategory from endpoint name (legacy endpoints)
            if collection_name == 'tests' and 'testCategory' not in data_in:
                name = getattr(request.resolver_match, 'url_name', None)
                if name:
                    mapping = {
                        'electrical_tests': 'Electrical',
                        'assembly_tests': 'Assembly',
                        'functional_tests': 'Functional',
                        'system_tests': 'System',
                    }
                    inferred = mapping.get(name)
                    if inferred:
                        data_in['testCategory'] = inferred

            # Support nested warehouse/batches/series payloads for bulk inserts
            if collection_name in ('warehouse_records', 'houseStock') and isinstance(data_in.get('warehouse'), dict):
                base = data_in.get('warehouse', {})
                batches = data_in.get('batches', [])

                created_records = []
                for batch in batches:
                    batch_id = batch.get('batchId')
                    for series in batch.get('series', []):
                        series_code = series.get('seriesCode')
                        for device in series.get('devices', []):
                            record = {
                                **base,
                                'batchNumber': batch_id,
                                'seriesCode': series_code,
                                'deviceId': device.get('deviceId'),
                                'deviceSerial': device.get('serialNumber'),
                                'status': device.get('status'),
                                'isOld': device.get('isOld'),
                            }

                            serializer = serializer_class(data=record)
                            if not serializer.is_valid():
                                return Response(
                                    {'success': False, 'errors': serializer.errors},
                                    status=status.HTTP_400_BAD_REQUEST
                                )

                            validated = serializer.validated_data
                            # Auto-generate warehouseId when missing
                            if not validated.get('warehouseId'):
                                validated['warehouseId'] = f"WH-{datetime.datetime.utcnow():%Y%m%d%H%M%S}-{str(ObjectId())[-6:]}"

                            validated = _normalize_for_mongo(validated)
                            result = coll.insert_one(validated)
                            created = coll.find_one({'_id': result.inserted_id})
                            created_records.append(_format_mongo_doc(created))

                return Response({'success': True, 'data': created_records}, status=status.HTTP_201_CREATED)

            serializer = serializer_class(data=data_in)
            if not serializer.is_valid():
                return Response(
                    {'success': False, 'errors': serializer.errors},
                    status=status.HTTP_400_BAD_REQUEST
                )

            data = serializer.validated_data

            # Enforce device ↔ batch consistency for test/observation records
            if collection_name in ('tests', 'observation_reports'):
                device_id = data.get('deviceId')
                batch_number = data.get('batchNumber')
                if device_id and batch_number:
                    device_doc = _get_device(db, device_id=device_id)
                    if device_doc and device_doc.get('batchNumber') and batch_number != device_doc.get('batchNumber'):
                        return Response(
                            {'success': False, 'error': 'Device does not belong to the specified batch'},
                            status=status.HTTP_400_BAD_REQUEST
                        )

            # Prevent moving to next test stage while an open observation exists
            if collection_name == 'tests':
                device_id = data.get('deviceId')
                test_category = data.get('testCategory')
                if device_id and test_category:
                    open_obs = _get_open_observation(db, device_id=device_id)
                    if open_obs:
                        open_issue_type = open_obs.get('issueType')
                        if open_issue_type and open_issue_type != test_category:
                            return Response(
                                {'success': False, 'error': 'Cannot proceed to next test stage while an open observation exists.'},
                                status=status.HTTP_400_BAD_REQUEST
                            )

            # Block downstream operations if there are open observations for the device/batch
            if collection_name in ('labeling_records', 'packing_records'):
                serial = data.get('serialNumber') or data.get('deviceSerial')
                device_id = data.get('deviceId')
                if not device_id and serial:
                    device_doc = _get_device(db, serial=serial)
                    device_id = device_doc.get('deviceId') if device_doc else None

                if device_id and _get_open_observation(db, device_id=device_id):
                    return Response(
                        {'success': False, 'error': 'Cannot perform this operation while an open observation exists for the device.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

            if collection_name == 'qc_approvals':
                batch_number = data.get('batchNumber')
                if batch_number and _get_open_observation(db, batch_number=batch_number):
                    return Response(
                        {'success': False, 'error': 'Cannot approve QC while open observations exist.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

            if collection_name == 'release_records':
                batch_number = data.get('batchNumber')
                if batch_number and _get_open_observation(db, batch_number=batch_number):
                    return Response(
                        {'success': False, 'error': 'Cannot release while open observations exist.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

            # Auto attach latest batch if not provided (non-observation collections)
            if collection_name != 'batches' and collection_name != 'observation_reports' and not data.get('batchNumber'):
                latest_batch = db['batches'].find_one(sort=[('_id', -1)])
                if latest_batch:
                    data['batchNumber'] = latest_batch.get('batchNumber')


            # ------------------------
            # Prevent duplicates (batch/device)
            # ------------------------
            if collection_name == 'batches' and 'batchNumber' in data:
                existing = db['batches'].find_one({'batchNumber': data['batchNumber']})
                if existing:
                    return Response(
                        {'success': False, 'error': 'Batch already exists'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

            if collection_name == 'devices':
                if 'deviceId' in data:
                    existing = db['devices'].find_one({'deviceId': data['deviceId']})
                    if existing:
                        return Response(
                            {'success': False, 'error': 'Device already exists'},
                            status=status.HTTP_400_BAD_REQUEST
                        )
                if 'serialNumber' in data:
                    existing = db['devices'].find_one({'serialNumber': data['serialNumber']})
                    if existing:
                        return Response(
                            {'success': False, 'error': 'Device with this serial already exists'},
                            status=status.HTTP_400_BAD_REQUEST
                        )

            if collection_name in ('warehouse_records', 'houseStock'):
                # Allow multiple records for the same warehouseId (different devices), but prevent exact duplicates.
                if data.get('warehouseId'):
                    # Only prevent duplicates when the request includes a device identifier.
                    # If deviceSerial/deviceId are missing/blank, allow creating warehouse records
                    # so "warehouse create" flows don't get blocked by an overly-broad uniqueness check.
                    if data.get('deviceSerial') or data.get('deviceId'):
                        query = {'warehouseId': data['warehouseId']}
                        if data.get('deviceSerial'):
                            query['deviceSerial'] = data['deviceSerial']
                        elif data.get('deviceId'):
                            query['deviceId'] = data['deviceId']

                        existing = coll.find_one(query)
                        if existing:
                            return Response(
                                {'success': False, 'error': 'Warehouse record already exists'},
                                status=status.HTTP_400_BAD_REQUEST
                            )
                else:
                    # Auto-generate a warehouseId if not provided
                    data['warehouseId'] = f"WH-{datetime.datetime.utcnow():%Y%m%d%H%M%S}-{str(ObjectId())[-6:]}"

            # Observation reports: only allow creating when a failing test exists (one open observation per issueType)
            if collection_name == 'observation_reports':
                device_id = data.get('deviceId')
                issue_type = data.get('issueType')
                batch_number = data.get('batchNumber')

                if not device_id or not issue_type:
                    return Response(
                        {'success': False, 'error': 'deviceId and issueType are required for observation reports'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if not _has_failed_test(db, device_id, issue_type, batch_number=batch_number):
                    return Response(
                        {'success': False, 'error': 'No failed test record found for this device and issue type'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                data.setdefault('issueDescription', '')
                data.setdefault('assignedTo', '')
                data.setdefault('recommendedAction', '')

                status_val = (data.get('status') or 'Open').strip() or 'Open'
                data['status'] = status_val

                active_key = None
                if status_val.lower() != 'closed':
                    active_key = f"{device_id}|{issue_type}"
                    data['activeKey'] = active_key
                else:
                    data.pop('activeKey', None)

                # Ensure a sparse unique index exists on activeKey (only non-closed issues)
                try:
                    coll.create_index([('activeKey', 1)], unique=True, sparse=True, name='obs_active_key')
                except Exception:
                    pass

                # If there is an active key, update existing record instead of creating a new one
                if active_key:
                    existing = coll.find_one({'activeKey': active_key})
                    if existing:
                        update_fields = {k: v for k, v in data.items() if k not in ['issueId', 'createdAt']}
                        update_fields['updatedAt'] = datetime.datetime.utcnow()

                        update_ops = {'$set': update_fields}

                        # If the request did not include batchNumber, remove it from the record
                        # (prevents legacy/stale batchNumber from persisting when API consumer does not provide it)
                        if 'batchNumber' not in data and 'batchNumber' in existing:
                            update_ops['$unset'] = {'batchNumber': ''}

                        coll.update_one({'_id': existing['_id']}, update_ops)
                        updated = coll.find_one({'_id': existing['_id']})

                        if status_val.lower() != 'closed':
                            _set_device_workflow_status(db, device_id, issue_type)
                            _ensure_rework_record(
                                db,
                                device_id,
                                batch_number,
                                issue_type,
                                updated.get('issueId'),
                                action=updated.get('recommendedAction') or ''
                            )

                        return Response(
                            {'success': True, 'data': _format_mongo_doc(updated)},
                            status=status.HTTP_200_OK
                        )

                # new issue record: ensure ids + timestamps
                if not data.get('issueId'):
                    data['issueId'] = f"OBS-{datetime.datetime.utcnow():%Y%m%d%H%M%S}-{str(ObjectId())[-6:]}"
                now = datetime.datetime.utcnow()
                data.setdefault('createdAt', now)
                data['updatedAt'] = now

            # Normalize
            data = _normalize_for_mongo(data)

            # -----------------------------
            # Prevent duplicate test records: update existing if same device+category
            # -----------------------------
            if collection_name == 'tests' and data.get('deviceId') and data.get('testCategory'):
                query = {
                    'deviceId': data['deviceId'],
                    'testCategory': data['testCategory']
                }

                if data.get('batchNumber'):
                    query['batchNumber'] = data['batchNumber']

                existing = coll.find_one(query)
                if existing:
                    coll.update_one({'_id': existing['_id']}, {'$set': data})
                    updated = coll.find_one({'_id': existing['_id']})
                    _ensure_observation_from_failed_test(db, updated)
                    return Response(
                        {'success': True, 'data': _format_mongo_doc(updated)},
                        status=status.HTTP_200_OK
                    )

            result = coll.insert_one(data)
            created = coll.find_one({'_id': result.inserted_id})

            if collection_name == 'tests':
                _ensure_observation_from_failed_test(db, created)

            return Response(
                {'success': True, 'data': _format_mongo_doc(created)},
                status=status.HTTP_201_CREATED
            )

        # ------------------ GET ------------------
        if collection_name in ('warehouse_records', 'houseStock'):
            return _warehouse_summary_response(db, request)

        query = {}

        # Apply any explicit filter params from query string
        for key, val in request.query_params.items():
            if val is None or val == '':
                continue
            # ObjectID lookup if requested
            if key == 'id' or key == '_id':
                obj_id = _to_object_id(val)
                if obj_id:
                    query['_id'] = obj_id
                continue
            query[key] = val

        # Auto infer category for tests from legacy/alias url name
        if collection_name == 'tests':
            name = getattr(request.resolver_match, 'url_name', None)
            mapping = {
                'electrical_tests': 'Electrical',
                'assembly_tests': 'Assembly',
                'functional_tests': 'Functional',
                'system_tests': 'System',
            }
            inferred_category = mapping.get(name)
            if inferred_category and not request.query_params.get('testCategory'):
                query['testCategory'] = inferred_category

        items = [
            _format_mongo_doc(item)
            for item in coll.find(query).sort('_id', -1).limit(100)
        ]

        return Response({'success': True, 'data': items})

    return view


def _create_detail_view(collection_name, serializer_class):

    @api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
    @permission_classes([IsAuthenticated])
    def view(request, record_id):
        db = get_db()
        coll = db[collection_name]

        obj_id = _to_object_id(record_id)
        if not obj_id:
            return Response({'success': False, 'error': 'Invalid id'}, status=status.HTTP_404_NOT_FOUND)

        existing = coll.find_one({'_id': obj_id})
        if not existing:
            return Response({'success': False, 'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

        if request.method == 'GET':
            return Response({'success': True, 'data': _format_mongo_doc(existing)})

        if request.method == 'DELETE':
            coll.delete_one({'_id': obj_id})
            return Response({'success': True})

        # PUT/PATCH
        partial = request.method == 'PATCH'
        serializer = serializer_class(data=request.data, partial=partial)
        if not serializer.is_valid():
            return Response(
                {'success': False, 'errors': serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data

        # Merge existing values with updates
        updated = dict(existing)
        updated.update(data)
        updated.pop('_id', None)

        # Auto attach latest batch if not provided (non-observation collections)
        if collection_name != 'batches' and collection_name != 'observation_reports' and not updated.get('batchNumber'):
            latest_batch = db['batches'].find_one(sort=[('_id', -1)])
            if latest_batch:
                updated['batchNumber'] = latest_batch.get('batchNumber')

        updated = _normalize_for_mongo(updated)

        # If a rework record has been marked completed, close the related observation and set for retest
        if collection_name == 'rework_records':
            old_status = str(existing.get('status') or '').strip().lower()
            new_status = str(updated.get('status') or '').strip().lower()
            if old_status != 'completed' and new_status == 'completed':
                observation_id = updated.get('observationId') or existing.get('observationId')
                device_id = updated.get('deviceId') or existing.get('deviceId')
                issue_type = None
                if observation_id:
                    obs = db['observation_reports'].find_one({'issueId': observation_id})
                    if obs:
                        issue_type = obs.get('issueType')

                _close_observation_for_issue(
                    db,
                    observation_id=observation_id,
                    device_id=device_id,
                    issue_type=issue_type
                )

                if device_id and issue_type:
                    db['devices'].update_one(
                        {'deviceId': device_id},
                        {'$set': {'workflowStatus': f'Retest {issue_type}'}}
                    )

        coll.update_one({'_id': obj_id}, {'$set': updated})
        updated_doc = coll.find_one({'_id': obj_id})

        return Response({'success': True, 'data': _format_mongo_doc(updated_doc)})

    return view


# -----------------------------
# Collections (UPDATED)
# -----------------------------
batches = _create_list_create_view('batches', BatchSerializer)
batch_detail = _create_detail_view('batches', BatchSerializer)

devices = _create_list_create_view('devices', DeviceSerializer)
device_detail = _create_detail_view('devices', DeviceSerializer)

# ✅ SINGLE TEST COLLECTION (IMPORTANT FIX)
tests = _create_list_create_view('tests', TestSerializer)
test_detail = _create_detail_view('tests', TestSerializer)

observation_reports = _create_list_create_view('observation_reports', ObservationReportSerializer)
observation_report_detail = _create_detail_view('observation_reports', ObservationReportSerializer)

rework_records = _create_list_create_view('rework_records', ReworkSerializer)
rework_record_detail = _create_detail_view('rework_records', ReworkSerializer)

labeling_records = _create_list_create_view('labeling_records', LabelingSerializer)
labeling_record_detail = _create_detail_view('labeling_records', LabelingSerializer)

packing_records = _create_list_create_view('packing_records', PackingSerializer)
packing_record_detail = _create_detail_view('packing_records', PackingSerializer)

qc_approvals = _create_list_create_view('qc_approvals', QCApprovalSerializer)
qc_approval_detail = _create_detail_view('qc_approvals', QCApprovalSerializer)

quarantine_records = _create_list_create_view('quarantine_records', QuarantineSerializer)
quarantine_record_detail = _create_detail_view('quarantine_records', QuarantineSerializer)

release_records = _create_list_create_view('release_records', ReleaseSerializer)
release_record_detail = _create_detail_view('release_records', ReleaseSerializer)

warehouse_records = _create_list_create_view('houseStock', WarehouseSerializer)
warehouse_record_detail = _create_detail_view('houseStock', WarehouseSerializer)

device_materials = _create_list_create_view('device_materials', DeviceMaterialSerializer)
device_materials_detail = _create_detail_view('device_materials', DeviceMaterialSerializer)


# -----------------------------
# Batch Table API (FINAL)
# -----------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def batch_table(request):

    batch_number = request.query_params.get('batchNumber') or request.query_params.get('batchId')

    if not batch_number:
        return Response(
            {'success': False, 'error': 'batchNumber required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    db = get_db()

    # Resolve batch
    batch_doc = _get_batch_by_identifier(db, batch_number=batch_number)

    if not batch_doc:
        return Response(
            {'success': False, 'error': 'Batch not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    batch_number = batch_doc.get('batchNumber')

    def find(collection, extra=None):
        query = {'batchNumber': batch_number}
        if extra:
            query = {'$and': [query, extra]}

        return [
            _format_mongo_doc(x)
            for x in db[collection].find(query).sort('_id', -1)
        ]

    # Devices
    devices = find('devices')
    device_ids = [d.get('deviceId') for d in devices if d.get('deviceId')]
    serials = [d.get('serialNumber') for d in devices if d.get('serialNumber')]

    # ✅ TESTS (single collection)
    tests = find('tests')

    # Build nested tests per device and category
    tests_by_device = {}
    for t in tests:
        dev_id = t.get('deviceId')
        if not dev_id:
            continue

        category = (t.get('testCategory') or '').strip().lower()
        if not category:
            continue

        # Normalize output fields for the UI
        entry = {
            **{k: v for k, v in t.items() if k not in ['_id', 'id', 'batchId', 'batchNumber', 'deviceId', 'testCategory', 'testStatus', 'date']},
            'result': t.get('testStatus') or t.get('testResult'),
            'testedAt': t.get('date')
        }

        tests_by_device.setdefault(dev_id, {})[category] = entry

    # Attach tests, observations, and rework records under each device (nested structure)
    observation_reports = find('observation_reports', {
        '$or': [
            {'deviceId': {'$in': device_ids}},
            {'serialNumber': {'$in': serials}},
        ]
    })
    rework_records = find('rework_records', {'deviceId': {'$in': device_ids}})

    obs_by_device = defaultdict(list)
    for o in observation_reports:
        if o.get('deviceId'):
            obs_by_device[o['deviceId']].append(o)
        elif o.get('serialNumber'):
            obs_by_device[o['serialNumber']].append(o)

    rework_by_device = defaultdict(list)
    for r in rework_records:
        if r.get('deviceId'):
            rework_by_device[r['deviceId']].append(r)

    devices_with_tests = []
    for d in devices:
        dev = dict(d)
        device_id = dev.get('deviceId')
        serial = dev.get('serialNumber')

        dev['tests'] = tests_by_device.get(device_id, {})
        dev['observationReports'] = (
            obs_by_device.get(device_id, []) +
            obs_by_device.get(serial, [])
        )
        dev['reworkRecords'] = rework_by_device.get(device_id, [])

        open_obs = next(
            (o for o in dev['observationReports'] if str(o.get('status') or '').strip().lower() != 'closed'),
            None
        )
        if open_obs and open_obs.get('issueType'):
            dev['workflowStatus'] = f"Failed at {open_obs.get('issueType')}"

        devices_with_tests.append(dev)

    # Compute dynamic totals based on devices
    total_units_produced = len(devices_with_tests)
    total_units_passed = sum(1 for d in devices_with_tests if str(d.get('overallStatus', '')).lower() == 'pass')
    total_failed_units = total_units_produced - total_units_passed

    batch_response = _format_mongo_doc(batch_doc)
    batch_response['totalUnitsProduced'] = total_units_produced
    batch_response['totalUnitsPassed'] = total_units_passed
    batch_response['totalFailedUnits'] = total_failed_units

    return Response({
        "success": True,
        "data": {
            "batch": batch_response,
            "devices": devices_with_tests,
            "tests": tests,
            "observationReports": observation_reports,
            "reworkRecords": rework_records,
            "labelingRecords": find('labeling_records', {'deviceSerialNumber': {'$in': serials}}),
            "packingRecords": find('packing_records', {'deviceSerial': {'$in': serials}}),
            "qcApprovals": find('qc_approvals', {'batchNumber': batch_number}),
            "quarantineRecords": find('quarantine_records', {'deviceSerial': {'$in': serials}}),
            "warehouseRecords": find('warehouse_records', {
                '$or': [
                    {'batchNumber': batch_number},
                    {'deviceSerial': {'$in': serials}},
                    {'deviceId': {'$in': device_ids}},
                ]
            }),
            "deviceMaterialRecords": find('device_materials', {'batchNumber': batch_number}),
            "releaseRecords": find('release_records'),
        }
    })


# -----------------------------
# Batch Hierarchy API (all batches / nested devices + records)
# -----------------------------
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def batch_hierarchy(request):
    db = get_db()

    batches = [
        _format_mongo_doc(x)
        for x in db['batches'].find().sort('_id', -1)
    ]

    devices = [
        _format_mongo_doc(x)
        for x in db['devices'].find().sort('_id', -1)
    ]

    tests = [
        _format_mongo_doc(x)
        for x in db['tests'].find().sort('_id', -1)
    ]

    observation_reports = [
        _format_mongo_doc(x)
        for x in db['observation_reports'].find().sort('_id', -1)
    ]

    rework_records = [
        _format_mongo_doc(x)
        for x in db['rework_records'].find().sort('_id', -1)
    ]

    labeling_records = [
        _format_mongo_doc(x)
        for x in db['labeling_records'].find().sort('_id', -1)
    ]

    packing_records = [
        _format_mongo_doc(x)
        for x in db['packing_records'].find().sort('_id', -1)
    ]

    qc_approvals = [
        _format_mongo_doc(x)
        for x in db['qc_approvals'].find().sort('_id', -1)
    ]

    quarantine_records = [
        _format_mongo_doc(x)
        for x in db['quarantine_records'].find().sort('_id', -1)
    ]

    release_records = [
        _format_mongo_doc(x)
        for x in db['release_records'].find().sort('_id', -1)
    ]

    devices_by_batch = defaultdict(list)
    for d in devices:
        devices_by_batch[d.get('batchNumber')].append(d)

    tests_by_device = defaultdict(list)
    for t in tests:
        tests_by_device[t.get('deviceId')].append(t)

    obs_by_device = defaultdict(list)
    for o in observation_reports:
        if o.get('deviceId'):
            obs_by_device[o.get('deviceId')].append(o)
        elif o.get('serialNumber'):
            obs_by_device[o.get('serialNumber')].append(o)

    rework_by_device = defaultdict(list)
    for r in rework_records:
        rework_by_device[r.get('deviceId')].append(r)

    labeling_by_serial = defaultdict(list)
    for l in labeling_records:
        labeling_by_serial[l.get('deviceSerialNumber')].append(l)

    packing_by_serial = defaultdict(list)
    for p in packing_records:
        packing_by_serial[p.get('deviceSerial')].append(p)

    quarantine_by_serial = defaultdict(list)
    for q in quarantine_records:
        quarantine_by_serial[q.get('deviceSerial')].append(q)

    qc_by_batch = defaultdict(list)
    for q in qc_approvals:
        qc_by_batch[q.get('batchNumber')].append(q)

    release_by_batch = defaultdict(list)
    for r in release_records:
        release_by_batch[r.get('batchNumber')].append(r)

    data = []
    for b in batches:
        batch_number = b.get('batchNumber')
        batch_entry = {
            'batch': b,
            'devices': []
        }

        for d in devices_by_batch.get(batch_number, []):
            device_id = d.get('deviceId')
            serial = d.get('serialNumber')

            obs = obs_by_device.get(device_id, []) + obs_by_device.get(serial, [])
            open_obs = next(
                (o for o in obs if str(o.get('status') or '').strip().lower() != 'closed'),
                None
            )
            workflow_status = d.get('workflowStatus')
            if open_obs and open_obs.get('issueType'):
                workflow_status = f"Failed at {open_obs.get('issueType')}"

            batch_entry['devices'].append({
                'device': d,
                'tests': tests_by_device.get(device_id, []),
                'workflowStatus': workflow_status,
                'observationReports': obs,
                'reworkRecords': rework_by_device.get(device_id, []),
                'labelingRecords': labeling_by_serial.get(serial, []),
                'packingRecords': packing_by_serial.get(serial, []),
                'quarantineRecords': quarantine_by_serial.get(serial, []),
            })

        batch_entry['qcApprovals'] = qc_by_batch.get(batch_number, [])
        batch_entry['releaseRecords'] = release_by_batch.get(batch_number, [])

        data.append(batch_entry)

    return Response({'success': True, 'data': data})
