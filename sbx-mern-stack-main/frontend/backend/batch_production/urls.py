from django.urls import path
from . import views

urlpatterns = [
    # BATCH
    path('batches/', views.batches, name='batches'),
    path('batches', views.batches),
    path('batches/<str:record_id>/', views.batch_detail, name='batch_detail'),
    path('batches/<str:record_id>', views.batch_detail),

    # DEVICES
    path('devices/', views.devices, name='devices'),
    path('devices', views.devices),
    path('devices/<str:record_id>/', views.device_detail, name='device_detail'),
    path('devices/<str:record_id>', views.device_detail),

    # ✅ SINGLE TEST API (IMPORTANT FIX)
    path('tests/', views.tests, name='tests'),
    path('tests', views.tests),
    path('tests/<str:record_id>/', views.test_detail, name='test_detail'),
    path('tests/<str:record_id>', views.test_detail),

    # ELECTRICAL TESTS (legacy/alternate URL)
    path('electrical-tests/', views.tests, name='electrical_tests'),
    path('electrical-tests', views.tests),
    path('electrical-tests/<str:record_id>/', views.test_detail, name='electrical_test_detail'),
    path('electrical-tests/<str:record_id>', views.test_detail),

    # ASSEMBLY TESTS (legacy/alternate URL)
    path('assembly-tests/', views.tests, name='assembly_tests'),
    path('assembly-tests', views.tests),
    path('assembly-tests/<str:record_id>/', views.test_detail, name='assembly_test_detail'),
    path('assembly-tests/<str:record_id>', views.test_detail),

    # FUNCTIONAL TESTS (legacy/alternate URL)
    path('functional-tests/', views.tests, name='functional_tests'),
    path('functional-tests', views.tests),
    path('functional-tests/<str:record_id>/', views.test_detail, name='functional_test_detail'),
    path('functional-tests/<str:record_id>', views.test_detail),

    # SYSTEM TESTS (legacy/alternate URL)
    path('system-tests/', views.tests, name='system_tests'),
    path('system-tests', views.tests),
    path('system-tests/<str:record_id>/', views.test_detail, name='system_test_detail'),
    path('system-tests/<str:record_id>', views.test_detail),

    # TABLE VIEW
    path('table/', views.batch_table, name='batch_table'),
    path('table', views.batch_table),

    # TABLE HIERARCHY (all batches -> devices -> tests + related records)
    path('table/hierarchy/', views.batch_hierarchy, name='batch_hierarchy'),
    path('table/hierarchy', views.batch_hierarchy),

    # OBSERVATION
    path('observation-reports/', views.observation_reports, name='observation_reports'),
    path('observation-reports', views.observation_reports),
    path('observation-reports/<str:record_id>/', views.observation_report_detail, name='observation_report_detail'),
    path('observation-reports/<str:record_id>', views.observation_report_detail),

    # REWORK
    path('rework-records/', views.rework_records, name='rework_records'),
    path('rework-records', views.rework_records),
    path('rework-records/<str:record_id>/', views.rework_record_detail, name='rework_record_detail'),
    path('rework-records/<str:record_id>', views.rework_record_detail),

    # LABELING
    path('labeling/', views.labeling_records, name='labeling_records'),
    path('labeling', views.labeling_records),
    path('labeling/<str:record_id>/', views.labeling_record_detail, name='labeling_record_detail'),
    path('labeling/<str:record_id>', views.labeling_record_detail),

    # PACKING
    path('packing/', views.packing_records, name='packing_records'),
    path('packing', views.packing_records),
    path('packing/<str:record_id>/', views.packing_record_detail, name='packing_record_detail'),
    path('packing/<str:record_id>', views.packing_record_detail),

    # QC APPROVAL
    path('qc-approvals/', views.qc_approvals, name='qc_approvals'),
    path('qc-approvals', views.qc_approvals),
    path('qc-approvals/<str:record_id>/', views.qc_approval_detail, name='qc_approval_detail'),
    path('qc-approvals/<str:record_id>', views.qc_approval_detail),

    # QUARANTINE
    path('quarantine/', views.quarantine_records, name='quarantine_records'),
    path('quarantine', views.quarantine_records),
    path('quarantine/<str:record_id>/', views.quarantine_record_detail, name='quarantine_record_detail'),
    path('quarantine/<str:record_id>', views.quarantine_record_detail),

    # WAREHOUSE (NEW)
    path('warehouse/summary/', views.warehouse_summary, name='warehouse_summary'),
    path('warehouse/summary', views.warehouse_summary),
    path('warehouse/devices/', views.warehouse_devices, name='warehouse_devices'),
    path('warehouse/devices', views.warehouse_devices),
    path('warehouse/', views.warehouse_records, name='warehouse_records'),
    path('warehouse', views.warehouse_records),
    path('warehouse/<str:record_id>/', views.warehouse_record_detail, name='warehouse_record_detail'),
    path('warehouse/<str:record_id>', views.warehouse_record_detail),

    # RELEASE
    path('releases/', views.release_records, name='release_records'),
    path('releases', views.release_records),
    # Release record detail (supports GET/PATCH/DELETE via release_record_detail)
    path('releases/<str:record_id>/', views.release_record_detail, name='release_record_detail'),
    path('releases/<str:record_id>', views.release_record_detail),

    # DEVICE MATERIALS
    path('device-materials/', views.device_materials, name='device_materials'),
    path('device-materials', views.device_materials),
    path('device-materials/<str:record_id>/', views.device_materials_detail, name='device_materials_detail'),
    path('device-materials/<str:record_id>', views.device_materials_detail),
]