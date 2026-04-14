from bson import ObjectId
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from utils.mongo import get_db
from .serializers import BillingSerializer, DocumentSerializer, PlanningSerializer


def _format_mongo_doc(doc):
    if not doc:
        return doc
    doc = dict(doc)
    if '_id' in doc:
        doc['id'] = str(doc.pop('_id'))
    return doc


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def documents(request):
    """Create or list document records."""
    db = get_db()
    coll = db['documents']

    if request.method == 'POST':
        serializer = DocumentSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        result = coll.insert_one(data)
        created = coll.find_one({'_id': result.inserted_id})
        return Response({'success': True, 'data': _format_mongo_doc(created)}, status=status.HTTP_201_CREATED)

    # GET
    items = [
        _format_mongo_doc(item)
        for item in coll.find().sort('_id', -1).limit(100)
    ]
    return Response({'success': True, 'data': items}, status=status.HTTP_200_OK)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def planning(request):
    """Create or list planning records."""
    db = get_db()
    coll = db['planning']

    if request.method == 'POST':
        serializer = PlanningSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        result = coll.insert_one(data)
        created = coll.find_one({'_id': result.inserted_id})
        return Response({'success': True, 'data': _format_mongo_doc(created)}, status=status.HTTP_201_CREATED)

    items = [
        _format_mongo_doc(item)
        for item in coll.find().sort('_id', -1).limit(100)
    ]
    return Response({'success': True, 'data': items}, status=status.HTTP_200_OK)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def billing(request):
    """Create or list billing records."""
    db = get_db()
    coll = db['billing']

    if request.method == 'POST':
        serializer = BillingSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        result = coll.insert_one(data)
        created = coll.find_one({'_id': result.inserted_id})
        return Response({'success': True, 'data': _format_mongo_doc(created)}, status=status.HTTP_201_CREATED)

    items = [
        _format_mongo_doc(item)
        for item in coll.find().sort('_id', -1).limit(100)
    ]
    return Response({'success': True, 'data': items}, status=status.HTTP_200_OK)
