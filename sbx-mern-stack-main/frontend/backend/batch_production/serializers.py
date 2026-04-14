from rest_framework import serializers


class BatchSerializer(serializers.Serializer):
    batchNumber = serializers.CharField(max_length=255)
    requisitionID = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    startProductionDate = serializers.CharField(max_length=50, required=False, allow_blank=True)
    endProductionDate = serializers.CharField(max_length=50, required=False, allow_blank=True)
    totalUnitsProduced = serializers.IntegerField(required=False)
    totalUnitsPassed = serializers.IntegerField(required=False)
    totalFailedUnits = serializers.IntegerField(required=False)
    status = serializers.CharField(max_length=50, required=False, allow_blank=True)
    quantity = serializers.IntegerField(required=False)
    qcApproval = serializers.CharField(max_length=50, required=False, allow_blank=True)
    approvedBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    approvalDate = serializers.CharField(max_length=50, required=False, allow_blank=True)


class DeviceSerializer(serializers.Serializer):
    batchNumber = serializers.CharField(max_length=255)
    deviceId = serializers.CharField(max_length=255)
    serialNumber = serializers.CharField(max_length=255, required=False, allow_blank=True)


# ✅ UNIFIED TEST SERIALIZER
class TestSerializer(serializers.Serializer):
    batchNumber = serializers.CharField(max_length=255)
    deviceId = serializers.CharField(max_length=255)

    testCategory = serializers.ChoiceField(choices=[
        'Electrical',
        'Assembly',
        'Functional',
        'System'
    ])

    testStatus = serializers.ChoiceField(choices=['Pass', 'Fail'], required=False)

    testedBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    date = serializers.CharField(max_length=50, required=False, allow_blank=True)
    remarks = serializers.CharField(required=False, allow_blank=True)

    # Electrical
    pcbVersion = serializers.CharField(max_length=255, required=False, allow_blank=True)
    inputVoltage = serializers.CharField(max_length=50, required=False, allow_blank=True)
    outputVoltage = serializers.CharField(max_length=50, required=False, allow_blank=True)
    currentConsumption = serializers.CharField(max_length=50, required=False, allow_blank=True)
    continuityTest = serializers.CharField(max_length=50, required=False, allow_blank=True)
    shortCircuitCheck = serializers.CharField(max_length=50, required=False, allow_blank=True)

    # Assembly
    mechanicalAssemblyStatus = serializers.CharField(max_length=50, required=False, allow_blank=True)
    connectorCheck = serializers.CharField(max_length=50, required=False, allow_blank=True)
    componentMounting = serializers.CharField(max_length=255, required=False, allow_blank=True)
    screwTightness = serializers.CharField(max_length=255, required=False, allow_blank=True)

    # Functional
    firmwareVersion = serializers.CharField(max_length=255, required=False, allow_blank=True)
    bootTest = serializers.CharField(max_length=50, required=False, allow_blank=True)
    sensorTest = serializers.CharField(max_length=50, required=False, allow_blank=True)
    buttonTest = serializers.CharField(max_length=50, required=False, allow_blank=True)
    communicationTest = serializers.CharField(max_length=50, required=False, allow_blank=True)
    displayTest = serializers.CharField(max_length=50, required=False, allow_blank=True)
    testResult = serializers.CharField(max_length=50, required=False, allow_blank=True)

    # System
    systemIntegrationTest = serializers.CharField(max_length=50, required=False, allow_blank=True)
    loadTestResult = serializers.CharField(max_length=255, required=False, allow_blank=True)
    networkTest = serializers.CharField(max_length=50, required=False, allow_blank=True)
    stabilityTestDuration = serializers.CharField(max_length=50, required=False, allow_blank=True)
    finalSystemStatus = serializers.CharField(max_length=50, required=False, allow_blank=True)


class ObservationReportSerializer(serializers.Serializer):
    batchNumber = serializers.CharField(max_length=255, required=True, allow_blank=False)
    deviceId = serializers.CharField(max_length=255, required=False, allow_blank=True)
    serialNumber = serializers.CharField(max_length=255, required=False, allow_blank=True)
    issueType = serializers.CharField(max_length=100, required=False, allow_blank=True)
    issueDescription = serializers.CharField(required=False, allow_blank=True)
    rootCause = serializers.CharField(required=False, allow_blank=True)
    recommendedAction = serializers.CharField(required=False, allow_blank=True)
    assignedTo = serializers.CharField(max_length=255, required=False, allow_blank=True)
    status = serializers.CharField(max_length=50, required=False, allow_blank=True)


class ReworkSerializer(serializers.Serializer):
    deviceId = serializers.CharField(max_length=255)
    observationId = serializers.CharField(max_length=255, required=False, allow_blank=True)
    reworkDetails = serializers.CharField(required=False, allow_blank=True)
    performedBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    date = serializers.CharField(max_length=50, required=False, allow_blank=True)
    status = serializers.CharField(max_length=50, required=False, allow_blank=True)


class LabelingSerializer(serializers.Serializer):
    serialNumber = serializers.CharField(max_length=255)
    manufacturingDate = serializers.CharField(max_length=50, required=False, allow_blank=True)
    qcPassedLabel = serializers.CharField(max_length=50, required=False, allow_blank=True)
    labelAppliedBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    date = serializers.CharField(max_length=50, required=False, allow_blank=True)


class PackingSerializer(serializers.Serializer):
    packingId = serializers.CharField(max_length=255)
    deviceSerial = serializers.CharField(max_length=255)
    packagingType = serializers.CharField(max_length=255, required=False, allow_blank=True)
    accessoriesIncluded = serializers.CharField(max_length=50, required=False, allow_blank=True)
    packedBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    date = serializers.CharField(max_length=50, required=False, allow_blank=True)


class QCApprovalSerializer(serializers.Serializer):
    batchNumber = serializers.CharField(max_length=255, required=False, allow_blank=True)
    totalUnitsProduced = serializers.IntegerField(required=False)
    totalUnitsPassed = serializers.IntegerField(required=False)
    totalFailedUnits = serializers.IntegerField(required=False)
    qcApproval = serializers.CharField(max_length=50, required=False, allow_blank=True)
    approvedBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    approvalDate = serializers.CharField(max_length=50, required=False, allow_blank=True)


class QuarantineSerializer(serializers.Serializer):
    quarantineId = serializers.CharField(max_length=255)
    deviceSerial = serializers.CharField(max_length=255)
    reason = serializers.CharField(max_length=255, required=False, allow_blank=True)
    actionRequired = serializers.CharField(max_length=255, required=False, allow_blank=True)
    status = serializers.CharField(max_length=50, required=False, allow_blank=True)


class ReleaseSerializer(serializers.Serializer):
    releaseId = serializers.CharField(max_length=255)
    releaseDate = serializers.CharField(max_length=50, required=False, allow_blank=True)
    releasedBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    channels = serializers.CharField(max_length=255, required=False, allow_blank=True)


class WarehouseSerializer(serializers.Serializer):
    warehouseId = serializers.CharField(max_length=255, required=False, allow_blank=True)
    warehouseType = serializers.ChoiceField(
        choices=[
            'Finished',
            'Quarantine',
            'Raw Material',
        ],
        required=False,
        allow_blank=True,
    )
    batchNumber = serializers.CharField(max_length=255, required=False, allow_blank=True)
    seriesCode = serializers.CharField(max_length=255, required=False, allow_blank=True)
    deviceId = serializers.CharField(max_length=255, required=False, allow_blank=True)
    deviceSerial = serializers.CharField(max_length=255, required=False, allow_blank=True)
    storageLocation = serializers.CharField(max_length=255, required=False, allow_blank=True)
    quantity = serializers.IntegerField(required=False)
    status = serializers.ChoiceField(
        choices=[
            'Stored',
            'Dispatched',
            'Blocked',
            'Passed',
            'Failed',
            'Pass',
        ],
        required=False,
        allow_blank=True,
    )

    def validate_status(self, value):
        if not value:
            return value

        cleaned = str(value).strip().title()
        if cleaned == 'Pass':
            cleaned = 'Passed'

        if cleaned not in ('Stored', 'Dispatched', 'Blocked', 'Passed', 'Failed'):
            raise serializers.ValidationError('Invalid warehouse status')

        return cleaned

    entryDate = serializers.CharField(max_length=50, required=False, allow_blank=True)
    exitDate = serializers.CharField(max_length=50, required=False, allow_blank=True)
    handledBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    isOld = serializers.BooleanField(required=False)

# DeviceMaterial Serializer

class DeviceMaterialSerializer(serializers.Serializer):
    deviceMaterialId = serializers.CharField(max_length=255, required=False, allow_blank=True)
    batchNumber = serializers.CharField(max_length=255, required=False, allow_blank=True)
    deviceId = serializers.CharField(max_length=255, required=False, allow_blank=True)
    serialNumber = serializers.CharField(max_length=255, required=False, allow_blank=True)
    deviceMaterial = serializers.CharField(max_length=255, required=False, allow_blank=True)
    PCB = serializers.CharField(max_length=255, required=False, allow_blank=True)
    enclosure = serializers.CharField(max_length=255, required=False, allow_blank=True)
    display = serializers.CharField(max_length=255, required=False, allow_blank=True)
    rubber = serializers.CharField(max_length=255, required=False, allow_blank=True)
    date = serializers.CharField(max_length=50, required=False, allow_blank=True)
    createdBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    approveBy = serializers.CharField(max_length=255, required=False, allow_blank=True)
    remarks = serializers.CharField(required=False, allow_blank=True)
