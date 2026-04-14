from rest_framework import serializers


class DocumentSerializer(serializers.Serializer):
    documentId = serializers.CharField(max_length=255)
    documentName = serializers.CharField(max_length=255)
    process = serializers.CharField(max_length=255, allow_blank=True, required=False)
    acl = serializers.CharField(max_length=100, allow_blank=True, required=False)
    lastUpdated = serializers.CharField(max_length=100, allow_blank=True, required=False)


class PlanningSerializer(serializers.Serializer):
    projectName = serializers.CharField(max_length=255)
    startDate = serializers.CharField(max_length=50, allow_blank=True, required=False)
    endDate = serializers.CharField(max_length=50, allow_blank=True, required=False)
    grafName = serializers.CharField(max_length=255, allow_blank=True, required=False)


class BillingSerializer(serializers.Serializer):
    invoiceId = serializers.CharField(max_length=255)
    supplierId = serializers.CharField(max_length=255)
    invoiceDate = serializers.CharField(max_length=50, allow_blank=True, required=False)
    dueDate = serializers.CharField(max_length=50, allow_blank=True, required=False)
    totalAmount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    status = serializers.CharField(max_length=50, default='Pending')
    qcStatus = serializers.CharField(max_length=50, allow_blank=True, required=False)
