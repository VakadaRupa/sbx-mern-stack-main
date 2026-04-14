import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Table } from './Table';
import { CreateBatch } from './CreateBatch';
import { CustomButton, CustomInput, CustomSelect, CustomTextarea } from '../../components';

const BATCH_COLUMNS = [
    { key: 'requisitionID', label: 'Requisition ID' },
    { key: 'batchNumber', label: 'Batch Number' },
    { key: 'status', label: 'Status' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'startProductionDate', label: 'Start Production Date' },
    { key: 'endProductionDate', label: 'End Production Date' },
    { key: 'approvedBy', label: 'Approved By' },
    { key: 'approvalDate', label: 'Approval Date' },
];

const defaultForm = {
    batchNumber: '',
    requisitionID: '',
    startProductionDate: '',
    endProductionDate: '',
    totalUnitsProduced: '',
    totalUnitsPassed: '',
    totalFailedUnits: '',
    status: '',
    quantity: '',
    qcApproval: '',
    approvedBy: '',
    approvalDate: '',
};

export const BatchManager = () => {
    const { token } = useAuth();
    const [batches, setBatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState(defaultForm);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [selectedBatch, setSelectedBatch] = useState(null);
    const [batchHistoryLoading, setBatchHistoryLoading] = useState(false);
    const [editingBatch, setEditingBatch] = useState(null);
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [deviceEditMode, setDeviceEditMode] = useState(false);
    const [deviceForm, setDeviceForm] = useState({
        deviceId: '',
        serialNumber: '',
        batchNumber: '',
        workflowStatus: '',
    });
    const [showAddDeviceForm, setShowAddDeviceForm] = useState(false);
    const [newDeviceForm, setNewDeviceForm] = useState({
        deviceId: '',
        serialNumber: '',
        workflowStatus: 'Pending',
        deviceMaterial: '',
        PCB: '',
        enclosure: '',
        display: '',
        rubber: '',
        battery: '',
        pvc: '',
        plasticComponents: '',
        sticker: '',
        cableAssembly: '',
        date: '',
        approveBy: '',
        remarks: '',
    });
    const [showDeviceMaterialForm, setShowDeviceMaterialForm] = useState(false);
    const [deviceMaterialForm, setDeviceMaterialForm] = useState({
        batchNumber: '',
        deviceId: '',
        serialNumber: '',
        deviceMaterial: '',
        PCB: '',
        enclosure: '',
        display: '',
        rubber: '',
        battery: '',
        pvc: '',
        plasticComponents: '',
        sticker: '',
        cableAssembly: '',
        date: '',
        approveBy: '',
        remarks: '',
    });
    const [editingMaterialId, setEditingMaterialId] = useState(null);
    const [testEditMode, setTestEditMode] = useState(null); // null, 'system', 'functional', 'assembly', 'electrical'
    const [testForm, setTestForm] = useState({
        system: {},
        functional: {},
        assembly: {},
        electrical: {},
    });

    const fetchBatches = async () => {
        setLoading(true);
        setError('');

        if (!token) {
            setError('Unauthorized: missing token.');
            setLoading(false);
            return;
        }

        try {
            const resp = await api.records.listBatches(token);
            if (Array.isArray(resp)) {
                setBatches(resp);
            } else if (resp.success) {
                setBatches(resp.data || []);
            } else {
                setError(resp.error || 'Batch list response error');
            }
        } catch (err) {
            setError('Fetch failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBatches();
    }, [token]);

    const handleViewBatch = async (rowIndex) => {
        const batch = batches[rowIndex];
        if (!batch || !batch.batchNumber) return;

        setBatchHistoryLoading(true);
        setError('');
        setMessage('');

        try {
            const resp = await api.records.getBatchTable(token, batch.batchNumber);
            if (resp.success) {
                setSelectedBatch(resp.data);
            } else {
                setError(resp.error || 'Failed to fetch batch history');
            }
        } catch (err) {
            setError('Failed to fetch batch history: ' + err.message);
        } finally {
            setBatchHistoryLoading(false);
        }
    };

    const handleEditBatch = (rowIndex) => {
        const batch = batches[rowIndex];
        if (!batch) return;

        setEditingBatch(batch);
        setFormData({
            batchNumber: batch.batchNumber || '',
            requisitionID: batch.requisitionID || '',
            startProductionDate: batch.startProductionDate || '',
            endProductionDate: batch.endProductionDate || '',
            totalUnitsProduced: batch.totalUnitsProduced || '',
            totalUnitsPassed: batch.totalUnitsPassed || '',
            totalFailedUnits: batch.totalFailedUnits || '',
            status: batch.status || '',
            quantity: batch.quantity || '',
            approvedBy: batch.approvedBy || '',
            approvalDate: batch.approvalDate || '',
        });
        setShowForm(true);
    };

    const handleCloseBatchHistory = () => {
        setSelectedBatch(null);
    };

    const selectedDeviceMaterials = () => {
        if (!selectedBatch?.deviceMaterialRecords || !selectedDevice) return [];
        return selectedBatch.deviceMaterialRecords.filter((mat) => {
            if (selectedDevice.deviceId && mat.deviceId === selectedDevice.deviceId) return true;
            if (selectedDevice.serialNumber && mat.serialNumber === selectedDevice.serialNumber) return true;
            return false;
        });
    };

    const handleSelectDevice = (device) => {
        setSelectedDevice(device);
        setDeviceEditMode(false);
        setDeviceForm({
            deviceId: device.deviceId || '',
            serialNumber: device.serialNumber || '',
            batchNumber: device.batchNumber || '',
            workflowStatus: device.workflowStatus || '',
        });
        setDeviceMaterialForm((prev) => ({
            ...prev,
            deviceId: device.deviceId || '',
            serialNumber: device.serialNumber || '',
            batchNumber: device.batchNumber || selectedBatch?.batch?.batchNumber || prev.batchNumber,
        }));
    };

    const handleBackToBatch = () => {
        setSelectedDevice(null);
        setDeviceEditMode(false);
    };

    const handleDeviceEditToggle = () => {
        if (!selectedDevice) return;
        setDeviceEditMode((prev) => !prev);
        setDeviceForm({
            deviceId: selectedDevice.deviceId || '',
            serialNumber: selectedDevice.serialNumber || '',
            batchNumber: selectedDevice.batchNumber || '',
            workflowStatus: selectedDevice.workflowStatus || '',
        });
    };

    const handleDeviceFormChange = (key, value) => {
        setDeviceForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleDeviceMaterialFormChange = (key, value) => {
        setDeviceMaterialForm((prev) => ({ ...prev, [key]: value }));
    };

    const resetDeviceMaterialForm = () => {
        setDeviceMaterialForm({
            batchNumber: selectedBatch?.batch?.batchNumber || '',
            deviceId: selectedDevice?.deviceId || '',
            serialNumber: selectedDevice?.serialNumber || '',
            deviceMaterial: '',
            PCB: '',
            enclosure: '',
            display: '',
            rubber: '',
            battery: '',
            pvc: '',
            plasticComponents: '',
            sticker: '',
            cableAssembly: '',
            date: '',
            approveBy: '',
            remarks: '',
        });
        setEditingMaterialId(null);
    };

    const reloadSelectedBatch = async () => {
        if (!selectedBatch?.batch?.batchNumber || !token) return;
        try {
            const resp = await api.records.getBatchTable(token, selectedBatch.batch.batchNumber);
            if (resp.success) {
                setSelectedBatch(resp.data);
            }
        } catch (err) {
            console.error('Failed to reload selected batch', err);
        }
    };

    const handleSubmitDeviceMaterial = async (e) => {
        e.preventDefault();

        setError('');
        setMessage('');

        if (!token) {
            setError('Unauthorized: missing token.');
            return;
        }

        const {
            deviceMaterial,
            battery,
            pvc,
            plasticComponents,
            sticker,
            cableAssembly,
            ...restDeviceMaterialForm
        } = deviceMaterialForm;

        const payload = {
            ...restDeviceMaterialForm,
            batchNumber: selectedBatch?.batch?.batchNumber || deviceMaterialForm.batchNumber,
            deviceId: selectedDevice?.deviceId || deviceMaterialForm.deviceId,
        };

        try {
            let resp;
            if (editingMaterialId) {
                resp = await api.records.updateDeviceMaterial(token, editingMaterialId, payload);
            } else {
                resp = await api.records.createDeviceMaterial(token, payload);
            }

            if (resp.success) {
                setMessage(editingMaterialId ? 'Device material updated successfully.' : 'Device material added successfully.');
                resetDeviceMaterialForm();
                await reloadSelectedBatch();
            } else {
                setError(resp.error || 'Failed to save device material.');
            }
        } catch (err) {
            setError('Failed to save device material: ' + err.message);
        }
    };

    const handleEditDeviceMaterial = (record) => {
        setEditingMaterialId(record.id || record._id);
        setDeviceMaterialForm({
            batchNumber: record.batchNumber || selectedBatch?.batch?.batchNumber || '',
            deviceId: record.deviceId || selectedDevice?.deviceId || '',
            serialNumber: record.serialNumber || selectedDevice?.serialNumber || '',
            PCB: record.PCB || '',
            enclosure: record.enclosure || '',
            display: record.display || '',
            rubber: record.rubber || '',
            battery: record.battery || '',
            pvc: record.pvc || '',
            plasticComponents: record.plasticComponents || '',
            sticker: record.sticker || '',
            cableAssembly: record.cableAssembly || '',
            date: record.date || '',
            approveBy: record.approveBy || '',
            remarks: record.remarks || '',
        });
        setShowDeviceMaterialForm(true);
    };

    const handleDeleteDeviceMaterial = async (recordId) => {
        if (!token || !recordId) return;
        try {
            const resp = await api.records.deleteDeviceMaterial(token, recordId);
            if (resp.success) {
                setMessage('Device material removed.');
                await reloadSelectedBatch();
            } else {
                setError(resp.error || 'Failed to delete device material.');
            }
        } catch (err) {
            setError('Failed to delete device material: ' + err.message);
        }
    };

    const handleSubmitDeviceEdit = async (e) => {
        e.preventDefault();
        if (!selectedDevice?.deviceId) {
            setError('No device selected for update.');
            return;
        }

        if (!token) {
            setError('Unauthorized: missing token.');
            return;
        }

        try {
            const resp = await api.records.updateDevice(token, selectedDevice.deviceId, {
                serialNumber: deviceForm.serialNumber,
                batchNumber: deviceForm.batchNumber,
                workflowStatus: deviceForm.workflowStatus,
            });

            if (resp.success) {
                setMessage('Device updated successfully.');
                setDeviceEditMode(false);

                // Keep selected device in sync with server.
                setSelectedDevice((prev) => ({ ...prev, ...resp.data }));

                // Refresh batch history if needed.
                if (selectedBatch?.batch?.batchNumber) {
                    const updatedBatch = await api.records.getBatchTable(token, selectedBatch.batch.batchNumber);
                    if (updatedBatch.success) {
                        setSelectedBatch(updatedBatch.data);
                    }
                }
            } else {
                setError(resp.error || 'Failed updating device.');
            }
        } catch (err) {
            setError('Failed updating device info: ' + err.message);
        }
    };

    const resetAddDeviceForm = () => {
        setNewDeviceForm({
            deviceId: '',
            serialNumber: '',
            workflowStatus: 'Pending',
            deviceMaterial: '',
            PCB: '',
            enclosure: '',
            display: '',
            rubber: '',
            battery: '',
            pvc: '',
            plasticComponents: '',
            sticker: '',
            cableAssembly: '',
            date: '',
            approveBy: '',
            remarks: '',
        });
    };

    const handleNewDeviceFormChange = (key, value) => {
        const nextValue = value && value.target ? value.target.value : value;
        setNewDeviceForm((prev) => ({ ...prev, [key]: nextValue }));
    };

    const handleSubmitNewDevice = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (!token) {
            setError('Unauthorized: missing token.');
            return;
        }

        if (!selectedBatch?.batch?.batchNumber) {
            setError('No selected batch to add the device to.');
            return;
        }

        if (!newDeviceForm.deviceId) {
            setError('Device ID is required.');
            return;
        }

        try {
            const payload = {
                deviceId: newDeviceForm.deviceId,
                serialNumber: newDeviceForm.serialNumber,
                batchNumber: selectedBatch.batch.batchNumber,
                workflowStatus: newDeviceForm.workflowStatus,
            };

            const resp = await api.records.createDevice(token, payload);

            if (resp.success) {
                    const hasMaterialData =
                    newDeviceForm.PCB ||
                    newDeviceForm.enclosure ||
                    newDeviceForm.display ||
                    newDeviceForm.rubber ||
                    newDeviceForm.approveBy ||
                    newDeviceForm.remarks;
                if (hasMaterialData) {
                    const materialPayload = {
                        batchNumber: selectedBatch.batch.batchNumber,
                        deviceId: newDeviceForm.deviceId,
                        serialNumber: newDeviceForm.serialNumber,
                        PCB: newDeviceForm.PCB,
                        enclosure: newDeviceForm.enclosure,
                        display: newDeviceForm.display,
                        rubber: newDeviceForm.rubber,
                        date: newDeviceForm.date,
                        approveBy: newDeviceForm.approveBy,
                        remarks: newDeviceForm.remarks,
                    };
                    await api.records.createDeviceMaterial(token, materialPayload);
                }

                setMessage('Device added successfully.');
                resetAddDeviceForm();
                setShowAddDeviceForm(false);

                // Refresh selected batch details
                const updated = await api.records.getBatchTable(token, selectedBatch.batch.batchNumber);
                if (updated.success) {
                    setSelectedBatch(updated.data);
                }
            } else {
                setError(resp.error || 'Failed to add device.');
            }
        } catch (err) {
            setError('Failed to create device: ' + err.message);
        }
    };

    const handleTestEditToggle = (testType) => {
        if (testEditMode === testType) {
            setTestEditMode(null);
        } else {
            setTestEditMode(testType);
            // Initialize form with current test data
            if (selectedDevice?.tests?.[testType]) {
                const existing = { ...selectedDevice.tests[testType] };
                if (existing.testedAt) {
                    existing.testedAt = normalizeDateTimeForInput(existing.testedAt);
                }
                setTestForm(prev => ({
                    ...prev,
                    [testType]: existing
                }));
            } else {
                setTestForm(prev => ({
                    ...prev,
                    [testType]: {}
                }));
            }
        }
    };

    const normalizeDateTimeForInput = (value) => {
        if (!value) return '';

        if (typeof value !== 'string') value = value.toString();

        // already datetime-local style
        if (value.includes('T')) {
            return value.slice(0, 16);
        }

        // date-only format YYYY-MM-DD -> set midnight
        const dateOnlyMatch = value.match(/^\d{4}-\d{2}-\d{2}$/);
        if (dateOnlyMatch) {
            return `${value}T00:00`;
        }

        // ISO with seconds
        const isoMatch = value.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/);
        if (isoMatch) {
            return value.slice(0, 16);
        }

        return '';
    };

    const getTestIdFromRecord = (testRecord) => {
        if (!testRecord || typeof testRecord !== 'object') return null;

        const candidates = [
            testRecord.id,
            testRecord._id,
            testRecord.testId,
            testRecord.deviceTestId,
            testRecord.recordId,
            testRecord._id?.$oid,
        ];

        for (const candidate of candidates) {
            if (candidate) {
                if (typeof candidate === 'object' && candidate.$oid) {
                    return candidate.$oid;
                }
                if (typeof candidate === 'string') {
                    const cleaned = candidate.trim();
                    if (cleaned && cleaned.toLowerCase() !== 'undefined') {
                        return cleaned;
                    }
                }
            }
        }
        return null;
    };

    const handleTestFormChange = (testType, field, value) => {
        const nextValue = value && value.target ? value.target.value : value;
        setTestForm(prev => ({
            ...prev,
            [testType]: {
                ...prev[testType],
                [field]: field === 'testedAt' ? normalizeDateTimeForInput(nextValue) : nextValue,
            }
        }));
    };

    const handleSubmitTestEdit = async (testType, e) => {
        e.preventDefault();
        if (!selectedDevice?.deviceId) {
            setError('No device selected for test update.');
            return;
        }

        if (!token) {
            setError('Unauthorized: missing token.');
            return;
        }

        try {
            const testData = {
                ...testForm[testType],
                deviceId: selectedDevice.deviceId,
                testCategory: testType,
            };

            let testId = getTestIdFromRecord(selectedDevice.tests?.[testType]) ||
                getTestIdFromRecord(testForm[testType]);

            if (!testId) {
                // fallback: fetch from API by category and device
                const categoryMap = {
                    functional: 'Functional',
                    system: 'System',
                    assembly: 'Assembly',
                    electrical: 'Electrical',
                };
                const category = categoryMap[testType.toLowerCase()] || testType;

                const lookup = await api.records.listTests(token, category, selectedDevice.deviceId);
                if (lookup.success && Array.isArray(lookup.data) && lookup.data.length > 0) {
                    const maybe = lookup.data.find((item) => {
                        if (!item || !item.deviceId) return false;
                        return item.deviceId === selectedDevice.deviceId;
                    });
                    if (maybe) {
                        testId = getTestIdFromRecord(maybe);
                    }
                }
            }

            if (!testId) {
                setError(`No test ID found for ${testType} test update.`);
                return;
            }

            const resp = await api.records.updateTest(token, testId, testData);

            if (resp.success) {
                setMessage(`${testType.charAt(0).toUpperCase() + testType.slice(1)} test updated successfully.`);
                setTestEditMode(null);

                // Refresh device data to show updated test info
                if (selectedBatch?.batch?.batchNumber) {
                    const updatedBatch = await api.records.getBatchTable(token, selectedBatch.batch.batchNumber);
                    if (updatedBatch.success) {
                        setSelectedBatch(updatedBatch.data);
                        // Update the selected device with new test data
                        const updatedDevice = updatedBatch.data.devices?.find(d => d.deviceId === selectedDevice.deviceId);
                        if (updatedDevice) {
                            setSelectedDevice(updatedDevice);
                        }
                    }
                }
            } else {
                setError(resp.error || `Failed updating ${testType} test.`);
            }
        } catch (err) {
            setError(`Failed updating ${testType} test: ` + err.message);
        }
    };

    const handleEditCurrentBatch = () => {
        if (!selectedBatch?.batch) return;

        const batch = selectedBatch.batch;
        setEditingBatch(batch);
        setFormData({
            batchNumber: batch.batchNumber || '',
            requisitionID: batch.requisitionID || '',
            startProductionDate: batch.startProductionDate || '',
            endProductionDate: batch.endProductionDate || '',
            totalUnitsProduced: batch.totalUnitsProduced || '',
            totalUnitsPassed: batch.totalUnitsPassed || '',
            totalFailedUnits: batch.totalFailedUnits || '',
            status: batch.status || '',
            quantity: batch.quantity || '',
            qcApproval: batch.qcApproval || '',
            approvedBy: batch.approvedBy || '',
            approvalDate: batch.approvalDate || '',
        });
        setShowForm(true);
    };

    const handleChange = (key, value) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (!formData.batchNumber || formData.batchNumber.toString().trim() === '') {
            setError('Batch Number is required');
            return;
        }

        if (!token) {
            setError('Unauthorized: missing token.');
            return;
        }

        const payload = {
            ...formData,
            totalUnitsProduced: formData.totalUnitsProduced ? Number(formData.totalUnitsProduced) : undefined,
            totalUnitsPassed: formData.totalUnitsPassed ? Number(formData.totalUnitsPassed) : undefined,
            totalFailedUnits: formData.totalFailedUnits ? Number(formData.totalFailedUnits) : undefined,
            quantity: formData.quantity ? Number(formData.quantity) : undefined,
        };

        try {
            const resp = editingBatch
                ? await api.records.updateBatch(token, editingBatch.id || editingBatch.batchNumber, payload)
                : await api.records.createBatch(token, payload);

            if (resp.success) {
                setMessage(editingBatch ? 'Batch updated' : 'Batch created');
                setFormData(defaultForm);
                setEditingBatch(null);
                setShowForm(false);
                fetchBatches();
            } else {
                setError(resp.error || (editingBatch ? 'Failed updating batch.' : 'Failed creating batch.'));
            }
        } catch (err) {
            setError((editingBatch ? 'Update' : 'Create') + ' failed: ' + err.message);
        }
    };

    return (
        <>
            <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
                <div className="w-full max-w-full px-2 sm:px-4 lg:px-6 mx-auto">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                        <h1 className="text-xl sm:text-2xl font-bold">Batch Production</h1>
                        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                            <CustomButton
                                type="button"
                                onClick={() => setShowForm((prev) => !prev)}
                                variant="primary"
                                className="w-full sm:w-auto"
                            >
                                {showForm ? 'Close Form' : 'Add Batch'}
                            </CustomButton>
                            <CustomButton
                                type="button"
                                onClick={fetchBatches}
                                variant="secondary"
                                className="w-full sm:w-auto"
                            >
                                Refresh
                            </CustomButton>
                        </div>
                    </div>

                    {message && <div className="mb-3 rounded border border-green-200 bg-green-50 p-3 text-green-700">{message}</div>}
                    {error && <div className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}

                    {showForm && (
                        <CreateBatch
                            formData={formData}
                            onChange={handleChange}
                            onSubmit={handleCreate}
                            onCancel={() => {
                                setShowForm(false);
                                setEditingBatch(null);
                                setFormData(defaultForm);
                            }}
                            error={error}
                            isEditing={!!editingBatch}
                        />
                    )}

                    {!showForm && !selectedBatch && (
                        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-3 text-xs sm:text-sm md:text-base">
                            {loading ? (
                                <p>Loading batches...</p>
                            ) : (
                                <Table columns={BATCH_COLUMNS} data={batches} onViewRow={handleViewBatch} onEditRow={handleEditBatch} />
                            )}
                        </div>
                    )}

                    <div>
                        {selectedBatch && !selectedDevice && (
                            <div className="mt-6 space-y-4 text-sm md:text-base">
                                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-2">
                                        <div>
                                            <h2 className="text-lg sm:text-xl font-semibold">Batch Details: {selectedBatch.batch?.batchNumber}</h2>
                                            <p className="text-sm text-gray-600">Total Units to track within this batch: {selectedBatch.batch?.totalUnitsProduced ?? 0}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <CustomButton type="button" onClick={handleEditCurrentBatch} variant="primary">Edit Batch</CustomButton>
                                            <CustomButton type="button" onClick={handleCloseBatchHistory} variant="secondary">Close</CustomButton>
                                        </div>
                                    </div>
                                    <div className="mb-3">
                                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blue-500"
                                                style={{ width: `${selectedBatch.batch?.totalUnitsProduced ? Math.round(((selectedBatch.batch?.totalUnitsPassed ?? 0) / selectedBatch.batch.totalUnitsProduced) * 100) : 0}%` }}
                                            />
                                        </div>
                                        <p className="mt-1 text-xs text-gray-500">{selectedBatch.batch?.totalUnitsPassed ?? 0} passed / {selectedBatch.batch?.totalUnitsProduced ?? 0} total ({selectedBatch.batch?.totalUnitsProduced ? Math.round(((selectedBatch.batch?.totalUnitsPassed ?? 0) / selectedBatch.batch.totalUnitsProduced) * 100) : 0}%)</p>
                                    </div>

                                    {batchHistoryLoading ? (
                                        <p>Loading batch details...</p>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="border border-gray-200 rounded-lg p-4 bg-white">
                                                <h3 className="font-medium mb-3 text-base">Batch Information</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    <div><strong>Batch Number:</strong> {selectedBatch.batch?.batchNumber}</div>
                                                    <div><strong>Requisition ID:</strong> {selectedBatch.batch?.requisitionID}</div>
                                                    <div><strong>Total Units :</strong> {selectedBatch.batch?.totalUnitsProduced}</div>
                                                    <div><strong>Total Units Passed:</strong> {selectedBatch.batch?.totalUnitsPassed}</div>
                                                    <div><strong>Total Failed Units:</strong> {selectedBatch.batch?.totalFailedUnits}</div>
                                                    <div><strong>Status:</strong> {selectedBatch.batch?.status || 'N/A'}</div>
                                                    <div><strong>Quantity:</strong> {selectedBatch.batch?.quantity || 'N/A'}</div>
                                                    <div><strong>QC Approval:</strong> {selectedBatch.batch?.qcApproval || 'N/A'}</div>
                                                    <div><strong>Approved By:</strong> {selectedBatch.batch?.approvedBy || 'N/A'}</div>
                                                    <div><strong>Approval Date:</strong> {selectedBatch.batch?.approvalDate || 'N/A'}</div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <h2 className="text-lg sm:text-xl font-semibold">Devices ({selectedBatch.devices?.length || 0})</h2>
                                        <CustomButton type="button" onClick={() => setShowAddDeviceForm((prev) => !prev)} variant="primary" className="text-sm">
                                            {showAddDeviceForm ? 'Cancel' : 'New Device'}
                                        </CustomButton>
                                    </div>
                                    {showAddDeviceForm ? (
                                        <form onSubmit={handleSubmitNewDevice} className="space-y-3">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                <CustomInput label="Device ID" value={newDeviceForm.deviceId} onChange={(e) => handleNewDeviceFormChange('deviceId', e.target.value)} required />
                                                <CustomInput label="Serial Number" value={newDeviceForm.serialNumber} onChange={(e) => handleNewDeviceFormChange('serialNumber', e.target.value)} />
                                                <CustomInput label="PCB" value={newDeviceForm.PCB} onChange={(e) => handleNewDeviceFormChange('PCB', e.target.value)} />
                                                <CustomInput label="Enclosure" value={newDeviceForm.enclosure} onChange={(e) => handleNewDeviceFormChange('enclosure', e.target.value)} />
                                                <CustomInput label="Display" value={newDeviceForm.display} onChange={(e) => handleNewDeviceFormChange('display', e.target.value)} />
                                                <CustomInput label="Rubber" value={newDeviceForm.rubber} onChange={(e) => handleNewDeviceFormChange('rubber', e.target.value)} />
                                                <CustomInput label="Date" type="date" value={newDeviceForm.date} onChange={(e) => handleNewDeviceFormChange('date', e.target.value)} />
                                                <CustomInput label="Approved By" value={newDeviceForm.approveBy} onChange={(e) => handleNewDeviceFormChange('approveBy', e.target.value)} />
                                                <CustomTextarea label="Remarks" value={newDeviceForm.remarks} onChange={(e) => handleNewDeviceFormChange('remarks', e.target.value)} />
                                            </div>
                                            <div className="flex justify-end gap-2">
                                                <CustomButton type="submit" variant="primary">Add Device</CustomButton>
                                                <CustomButton type="button" variant="secondary" onClick={() => { resetAddDeviceForm(); setShowAddDeviceForm(false); }}>Cancel</CustomButton>
                                            </div>
                                        </form>
                                    ) : selectedBatch.devices && selectedBatch.devices.length > 0 ? (
                                        <div className="border border-gray-300 rounded-lg overflow-hidden">
                                            <div className="overflow-y-auto" style={{ maxHeight: '300px' }}>
                                                <table className="w-full text-sm">
                                                    <thead>
                                                        <tr className="bg-gray-100 sticky top-0">
                                                            <th className="border-b border-gray-300 px-4 py-2 text-left font-medium">Device Name</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {selectedBatch.devices.map((device, idx) => (
                                                            <tr key={idx} className="border-b border-gray-200 hover:bg-blue-50 cursor-pointer" onClick={() => handleSelectDevice(device)}>
                                                                <td className="px-4 py-3">{device.deviceId}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500">No devices available for this batch.</p>
                                    )}
                                </div>


                            </div>
                        )}

                        {selectedBatch && !selectedDevice && (
                            <div className="mt-4 bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                                <div className="flex justify-between items-center mb-3">
                                    <h2 className="text-lg sm:text-xl font-semibold">QC Approval Report</h2>
                                    <CustomButton type="button" onClick={() => window.location.href = '/qc-approvals'} variant="secondary" className="text-sm">
                                        Open QC Approval Page
                                    </CustomButton>
                                </div>

                                {(!selectedBatch.qcApprovals || selectedBatch.qcApprovals.length === 0) ? (
                                    <p className="text-sm text-gray-500">No QC approval record for this batch yet.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-sm table-auto border border-gray-200">
                                            <thead>
                                                <tr className="bg-gray-100">
                                                    <th className="px-2 py-1 border">QC Approval</th>
                                                    <th className="px-2 py-1 border">Approved By</th>
                                                    <th className="px-2 py-1 border">Approval Date</th>
                                                    <th className="px-2 py-1 border">Units Produced</th>
                                                    <th className="px-2 py-1 border">Units Passed</th>
                                                    <th className="px-2 py-1 border">Failed Units</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedBatch.qcApprovals?.map((qc) => (
                                                    <tr key={qc.id || qc._id} className="border-t hover:bg-blue-50">
                                                        <td className="px-2 py-1 border">{qc.qcApproval || '-'}</td>
                                                        <td className="px-2 py-1 border">{qc.approvedBy || '-'}</td>
                                                        <td className="px-2 py-1 border">{qc.approvalDate || '-'}</td>
                                                        <td className="px-2 py-1 border">{qc.totalUnitsProduced || '-'}</td>
                                                        <td className="px-2 py-1 border">{qc.totalUnitsPassed || '-'}</td>
                                                        <td className="px-2 py-1 border">{qc.totalFailedUnits || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}

                        {selectedDevice && (
                            <div className="mt-6 bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                                <div className="flex justify-between items-center mb-4 gap-2">
                                    <h2 className="text-lg font-semibold">Device Details: {selectedDevice.deviceId}</h2>
                                    <div className="flex gap-2">
                                        <CustomButton
                                            type="button"
                                            onClick={handleDeviceEditToggle}
                                            variant="primary"
                                        >
                                            {deviceEditMode ? 'Cancel Edit' : 'Edit Device'}
                                        </CustomButton>
                                        <CustomButton
                                            type="button"
                                            onClick={handleBackToBatch}
                                            variant="secondary"
                                        >
                                            Back to Batch
                                        </CustomButton>
                                    </div>
                                </div>

                                {deviceEditMode ? (
                                    <form onSubmit={handleSubmitDeviceEdit} className="space-y-4 border border-gray-200 bg-gray-50 rounded p-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-700">Device ID</label>
                                                <input
                                                    type="text"
                                                    value={deviceForm.deviceId}
                                                    readOnly
                                                    className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-700">Batch Number</label>
                                                <input
                                                    type="text"
                                                    value={deviceForm.batchNumber}
                                                    onChange={(e) => handleDeviceFormChange('batchNumber', e.target.value)}
                                                    className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-700">Serial Number</label>
                                                <input
                                                    type="text"
                                                    value={deviceForm.serialNumber}
                                                    onChange={(e) => handleDeviceFormChange('serialNumber', e.target.value)}
                                                    className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-700">Workflow Status</label>
                                                <input
                                                    type="text"
                                                    value={deviceForm.workflowStatus}
                                                    onChange={(e) => handleDeviceFormChange('workflowStatus', e.target.value)}
                                                    className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                type="submit"
                                                className="px-3 py-1.5 text-sm font-semibold text-white rounded bg-indigo-600 hover:bg-indigo-700"
                                            >
                                                Save Device
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleDeviceEditToggle}
                                                className="px-3 py-1.5 text-sm font-semibold rounded bg-gray-200 hover:bg-gray-300"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="space-y-6">
                                        {/* Device Information */}
                                        <div>
                                            <h3 className="font-medium mb-3 text-base">Device Information</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                                                <div><strong>Device ID:</strong> {selectedDevice.deviceId}</div>
                                                <div><strong>Serial Number:</strong> {selectedDevice.serialNumber}</div>
                                                <div><strong>Batch Number:</strong> {selectedDevice.batchNumber}</div>
                                                <div><strong>Workflow Status:</strong> {selectedDevice.workflowStatus}</div>
                                            </div>
                                        </div>

                                        {/* Device Materials (per selected device) */}
                                        <div className="mb-4">
                                            <h3 className="font-medium mb-2 text-base">Device Materials (Selected Device)</h3>
                                            {selectedDeviceMaterials().length > 0 ? (
                                                <div className="overflow-x-auto border rounded">
                                                    <table className="w-full text-sm">
                                                        <thead>
                                                            <tr className="bg-gray-100">
                                                                <th className="px-2 py-1 border">Device ID</th>
                                                                <th className="px-2 py-1 border">Serial</th>
                                                                <th className="px-2 py-1 border">PCB</th>
                                                                <th className="px-2 py-1 border">Enclosure</th>
                                                                <th className="px-2 py-1 border">Display</th>
                                                                <th className="px-2 py-1 border">Rubber</th>
                                                                <th className="px-2 py-1 border">Date</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {selectedDeviceMaterials().map((mat) => (
                                                                <tr key={mat.id || mat._id} className="border-t">
                                                                    <td className="px-2 py-1 border">{mat.deviceId || '-'}</td>
                                                                    <td className="px-2 py-1 border">{mat.serialNumber || '-'}</td>
                                                                    <td className="px-2 py-1 border">{mat.PCB || '-'}</td>
                                                                    <td className="px-2 py-1 border">{mat.enclosure || '-'}</td>
                                                                    <td className="px-2 py-1 border">{mat.display || '-'}</td>
                                                                    <td className="px-2 py-1 border">{mat.rubber || '-'}</td>
                                                                    <td className="px-2 py-1 border">{mat.date || '-'}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            ) : (
                                                <p className="text-gray-500">No materials found for this device.</p>
                                            )}
                                        </div>

                                        {/* Device Tests */}
                                        {selectedDevice.tests && (
                                            <div>
                                                <h3 className="font-medium mb-3 text-base">Test Details</h3>

                                                {/* System Test */}
                                                {selectedDevice.tests.system && (
                                                    <div className="mb-4">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <h4 className="font-medium text-sm">System Test</h4>
                                                            <CustomButton
                                                                type="button"
                                                                onClick={() => handleTestEditToggle('system')}
                                                                variant="primary"
                                                                className="text-xs px-2 py-1"
                                                            >
                                                                {testEditMode === 'system' ? 'Cancel Edit' : 'Edit'}
                                                            </CustomButton>
                                                        </div>
                                                        {testEditMode === 'system' ? (
                                                            <form onSubmit={(e) => handleSubmitTestEdit('system', e)} className="bg-gray-50 p-3 rounded">
                                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs mb-3">
                                                                    <CustomInput
                                                                        label="Tested By"
                                                                        value={testForm.system?.testedBy || ''}
                                                                        onChange={(value) => handleTestFormChange('system', 'testedBy', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Result"
                                                                        value={testForm.system?.result || ''}
                                                                        onChange={(value) => handleTestFormChange('system', 'result', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomInput
                                                                        label="Tested At"
                                                                        type="datetime-local"
                                                                        value={testForm.system?.testedAt || ''}
                                                                        onChange={(value) => handleTestFormChange('system', 'testedAt', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="System Integration"
                                                                        value={testForm.system?.systemIntegrationTest || ''}
                                                                        onChange={(value) => handleTestFormChange('system', 'systemIntegrationTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Load Test"
                                                                        value={testForm.system?.loadTestResult || ''}
                                                                        onChange={(value) => handleTestFormChange('system', 'loadTestResult', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Network Test"
                                                                        value={testForm.system?.networkTest || ''}
                                                                        onChange={(value) => handleTestFormChange('system', 'networkTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomInput
                                                                        label="Stability Duration (hours)"
                                                                        type="number"
                                                                        value={testForm.system?.stabilityTestDuration || ''}
                                                                        onChange={(value) => handleTestFormChange('system', 'stabilityTestDuration', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Final Status"
                                                                        value={testForm.system?.finalSystemStatus || ''}
                                                                        onChange={(value) => handleTestFormChange('system', 'finalSystemStatus', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                </div>
                                                                <CustomTextarea
                                                                    label="Remarks"
                                                                    value={testForm.system?.remarks || ''}
                                                                    onChange={(value) => handleTestFormChange('system', 'remarks', value)}
                                                                    className="text-xs mb-3"
                                                                />
                                                                <div className="flex gap-2">
                                                                    <CustomButton type="submit" variant="primary" className="text-xs px-3 py-1">
                                                                        Save Changes
                                                                    </CustomButton>
                                                                    <CustomButton
                                                                        type="button"
                                                                        onClick={() => handleTestEditToggle('system')}
                                                                        variant="secondary"
                                                                        className="text-xs px-3 py-1"
                                                                    >
                                                                        Cancel
                                                                    </CustomButton>
                                                                </div>
                                                            </form>
                                                        ) : (
                                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs bg-gray-50 p-3 rounded">
                                                                <div><strong>Tested By:</strong> {selectedDevice.tests.system.testedBy}</div>
                                                                <div><strong>Result:</strong> {selectedDevice.tests.system.result}</div>
                                                                <div><strong>Tested At:</strong> {selectedDevice.tests.system.testedAt}</div>
                                                                <div><strong>System Integration:</strong> {selectedDevice.tests.system.systemIntegrationTest}</div>
                                                                <div><strong>Load Test:</strong> {selectedDevice.tests.system.loadTestResult}</div>
                                                                <div><strong>Network Test:</strong> {selectedDevice.tests.system.networkTest}</div>
                                                                <div><strong>Stability Duration:</strong> {selectedDevice.tests.system.stabilityTestDuration}h</div>
                                                                <div><strong>Final Status:</strong> {selectedDevice.tests.system.finalSystemStatus}</div>
                                                                <div><strong>Remarks:</strong> {selectedDevice.tests.system.remarks}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Functional Test */}
                                                {selectedDevice.tests.functional && (
                                                    <div className="mb-4">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <h4 className="font-medium text-sm">Functional Test</h4>
                                                            <CustomButton
                                                                type="button"
                                                                onClick={() => handleTestEditToggle('functional')}
                                                                variant="primary"
                                                                className="text-xs px-2 py-1"
                                                            >
                                                                {testEditMode === 'functional' ? 'Cancel Edit' : 'Edit'}
                                                            </CustomButton>
                                                        </div>
                                                        {testEditMode === 'functional' ? (
                                                            <form onSubmit={(e) => handleSubmitTestEdit('functional', e)} className="bg-blue-50 p-3 rounded">
                                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs mb-3">
                                                                    <CustomInput
                                                                        label="Tested By"
                                                                        value={testForm.functional?.testedBy || ''}
                                                                        onChange={(value) => handleTestFormChange('functional', 'testedBy', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Result"
                                                                        value={testForm.functional?.result || ''}
                                                                        onChange={(value) => handleTestFormChange('functional', 'result', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomInput
                                                                        label="Tested At"
                                                                        type="datetime-local"
                                                                        value={testForm.functional?.testedAt || ''}
                                                                        onChange={(value) => handleTestFormChange('functional', 'testedAt', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomInput
                                                                        label="Firmware Version"
                                                                        value={testForm.functional?.firmwareVersion || ''}
                                                                        onChange={(value) => handleTestFormChange('functional', 'firmwareVersion', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Boot Test"
                                                                        value={testForm.functional?.bootTest || ''}
                                                                        onChange={(value) => handleTestFormChange('functional', 'bootTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Sensor Test"
                                                                        value={testForm.functional?.sensorTest || ''}
                                                                        onChange={(value) => handleTestFormChange('functional', 'sensorTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Button Test"
                                                                        value={testForm.functional?.buttonTest || ''}
                                                                        onChange={(value) => handleTestFormChange('functional', 'buttonTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Communication Test"
                                                                        value={testForm.functional?.communicationTest || ''}
                                                                        onChange={(value) => handleTestFormChange('functional', 'communicationTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Display Test"
                                                                        value={testForm.functional?.displayTest || ''}
                                                                        onChange={(value) => handleTestFormChange('functional', 'displayTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                </div>
                                                                <CustomTextarea
                                                                    label="Remarks"
                                                                    value={testForm.functional?.remarks || ''}
                                                                    onChange={(value) => handleTestFormChange('functional', 'remarks', value)}
                                                                    className="text-xs mb-3"
                                                                />
                                                                <div className="flex gap-2">
                                                                    <CustomButton type="submit" variant="primary" className="text-xs px-3 py-1">
                                                                        Save Changes
                                                                    </CustomButton>
                                                                    <CustomButton
                                                                        type="button"
                                                                        onClick={() => handleTestEditToggle('functional')}
                                                                        variant="secondary"
                                                                        className="text-xs px-3 py-1"
                                                                    >
                                                                        Cancel
                                                                    </CustomButton>
                                                                </div>
                                                            </form>
                                                        ) : (
                                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs bg-blue-50 p-3 rounded">
                                                                <div><strong>Tested By:</strong> {selectedDevice.tests.functional.testedBy}</div>
                                                                <div><strong>Result:</strong> {selectedDevice.tests.functional.result}</div>
                                                                <div><strong>Tested At:</strong> {selectedDevice.tests.functional.testedAt}</div>
                                                                <div><strong>Firmware Version:</strong> {selectedDevice.tests.functional.firmwareVersion}</div>
                                                                <div><strong>Boot Test:</strong> {selectedDevice.tests.functional.bootTest}</div>
                                                                <div><strong>Sensor Test:</strong> {selectedDevice.tests.functional.sensorTest}</div>
                                                                <div><strong>Button Test:</strong> {selectedDevice.tests.functional.buttonTest}</div>
                                                                <div><strong>Communication Test:</strong> {selectedDevice.tests.functional.communicationTest}</div>
                                                                <div><strong>Display Test:</strong> {selectedDevice.tests.functional.displayTest}</div>
                                                                <div><strong>Remarks:</strong> {selectedDevice.tests.functional.remarks}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Assembly Test */}
                                                {selectedDevice.tests.assembly && (
                                                    <div className="mb-4">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <h4 className="font-medium text-sm">Assembly Test</h4>
                                                            <CustomButton
                                                                type="button"
                                                                onClick={() => handleTestEditToggle('assembly')}
                                                                variant="primary"
                                                                className="text-xs px-2 py-1"
                                                            >
                                                                {testEditMode === 'assembly' ? 'Cancel Edit' : 'Edit'}
                                                            </CustomButton>
                                                        </div>
                                                        {testEditMode === 'assembly' ? (
                                                            <form onSubmit={(e) => handleSubmitTestEdit('assembly', e)} className="bg-green-50 p-3 rounded">
                                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs mb-3">
                                                                    <CustomInput
                                                                        label="Tested By"
                                                                        value={testForm.assembly?.testedBy || ''}
                                                                        onChange={(value) => handleTestFormChange('assembly', 'testedBy', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Result"
                                                                        value={testForm.assembly?.result || ''}
                                                                        onChange={(value) => handleTestFormChange('assembly', 'result', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomInput
                                                                        label="Tested At"
                                                                        type="datetime-local"
                                                                        value={testForm.assembly?.testedAt || ''}
                                                                        onChange={(value) => handleTestFormChange('assembly', 'testedAt', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Mechanical Assembly"
                                                                        value={testForm.assembly?.mechanicalAssemblyStatus || ''}
                                                                        onChange={(value) => handleTestFormChange('assembly', 'mechanicalAssemblyStatus', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Connector Check"
                                                                        value={testForm.assembly?.connectorCheck || ''}
                                                                        onChange={(value) => handleTestFormChange('assembly', 'connectorCheck', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Component Mounting"
                                                                        value={testForm.assembly?.componentMounting || ''}
                                                                        onChange={(value) => handleTestFormChange('assembly', 'componentMounting', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Screw Tightness"
                                                                        value={testForm.assembly?.screwTightness || ''}
                                                                        onChange={(value) => handleTestFormChange('assembly', 'screwTightness', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                </div>
                                                                <CustomTextarea
                                                                    label="Remarks"
                                                                    value={testForm.assembly?.remarks || ''}
                                                                    onChange={(value) => handleTestFormChange('assembly', 'remarks', value)}
                                                                    className="text-xs mb-3"
                                                                />
                                                                <div className="flex gap-2">
                                                                    <CustomButton type="submit" variant="primary" className="text-xs px-3 py-1">
                                                                        Save Changes
                                                                    </CustomButton>
                                                                    <CustomButton
                                                                        type="button"
                                                                        onClick={() => handleTestEditToggle('assembly')}
                                                                        variant="secondary"
                                                                        className="text-xs px-3 py-1"
                                                                    >
                                                                        Cancel
                                                                    </CustomButton>
                                                                </div>
                                                            </form>
                                                        ) : (
                                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs bg-green-50 p-3 rounded">
                                                                <div><strong>Tested By:</strong> {selectedDevice.tests.assembly.testedBy}</div>
                                                                <div><strong>Result:</strong> {selectedDevice.tests.assembly.result}</div>
                                                                <div><strong>Tested At:</strong> {selectedDevice.tests.assembly.testedAt}</div>
                                                                <div><strong>Mechanical Assembly:</strong> {selectedDevice.tests.assembly.mechanicalAssemblyStatus}</div>
                                                                <div><strong>Connector Check:</strong> {selectedDevice.tests.assembly.connectorCheck}</div>
                                                                <div><strong>Component Mounting:</strong> {selectedDevice.tests.assembly.componentMounting}</div>
                                                                <div><strong>Screw Tightness:</strong> {selectedDevice.tests.assembly.screwTightness}</div>
                                                                <div><strong>Remarks:</strong> {selectedDevice.tests.assembly.remarks}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Electrical Test */}
                                                {selectedDevice.tests.electrical && (
                                                    <div className="mb-4">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <h4 className="font-medium text-sm">Electrical Test</h4>
                                                            <CustomButton
                                                                type="button"
                                                                onClick={() => handleTestEditToggle('electrical')}
                                                                variant="primary"
                                                                className="text-xs px-2 py-1"
                                                            >
                                                                {testEditMode === 'electrical' ? 'Cancel Edit' : 'Edit'}
                                                            </CustomButton>
                                                        </div>
                                                        {testEditMode === 'electrical' ? (
                                                            <form onSubmit={(e) => handleSubmitTestEdit('electrical', e)} className="bg-yellow-50 p-3 rounded">
                                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs mb-3">
                                                                    <CustomInput
                                                                        label="Tested By"
                                                                        value={testForm.electrical?.testedBy || ''}
                                                                        onChange={(value) => handleTestFormChange('electrical', 'testedBy', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Result"
                                                                        value={testForm.electrical?.result || ''}
                                                                        onChange={(value) => handleTestFormChange('electrical', 'result', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomInput
                                                                        label="Tested At"
                                                                        type="datetime-local"
                                                                        value={testForm.electrical?.testedAt || ''}
                                                                        onChange={(value) => handleTestFormChange('electrical', 'testedAt', value)}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Voltage Test"
                                                                        value={testForm.electrical?.voltageTest || ''}
                                                                        onChange={(value) => handleTestFormChange('electrical', 'voltageTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Current Test"
                                                                        value={testForm.electrical?.currentTest || ''}
                                                                        onChange={(value) => handleTestFormChange('electrical', 'currentTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Resistance Test"
                                                                        value={testForm.electrical?.resistanceTest || ''}
                                                                        onChange={(value) => handleTestFormChange('electrical', 'resistanceTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomSelect
                                                                        label="Insulation Test"
                                                                        value={testForm.electrical?.insulationTest || ''}
                                                                        onChange={(value) => handleTestFormChange('electrical', 'insulationTest', value)}
                                                                        options={[
                                                                            { value: 'Pass', label: 'Pass' },
                                                                            { value: 'Fail', label: 'Fail' },
                                                                            { value: 'Pending', label: 'Pending' }
                                                                        ]}
                                                                        className="text-xs"
                                                                    />
                                                                    <CustomInput
                                                                        label="Power Consumption (W)"
                                                                        type="number"
                                                                        step="0.01"
                                                                        value={testForm.electrical?.powerConsumption || ''}
                                                                        onChange={(value) => handleTestFormChange('electrical', 'powerConsumption', value)}
                                                                        className="text-xs"
                                                                    />
                                                                </div>
                                                                <CustomTextarea
                                                                    label="Remarks"
                                                                    value={testForm.electrical?.remarks || ''}
                                                                    onChange={(value) => handleTestFormChange('electrical', 'remarks', value)}
                                                                    className="text-xs mb-3"
                                                                />
                                                                <div className="flex gap-2">
                                                                    <CustomButton type="submit" variant="primary" className="text-xs px-3 py-1">
                                                                        Save Changes
                                                                    </CustomButton>
                                                                    <CustomButton
                                                                        type="button"
                                                                        onClick={() => handleTestEditToggle('electrical')}
                                                                        variant="secondary"
                                                                        className="text-xs px-3 py-1"
                                                                    >
                                                                        Cancel
                                                                    </CustomButton>
                                                                </div>
                                                            </form>
                                                        ) : (
                                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-xs bg-yellow-50 p-3 rounded">
                                                                <div><strong>Tested By:</strong> {selectedDevice.tests.electrical.testedBy}</div>
                                                                <div><strong>Result:</strong> {selectedDevice.tests.electrical.result}</div>
                                                                <div><strong>Tested At:</strong> {selectedDevice.tests.electrical.testedAt}</div>
                                                                <div><strong>Voltage Test:</strong> {selectedDevice.tests.electrical.voltageTest}</div>
                                                                <div><strong>Current Test:</strong> {selectedDevice.tests.electrical.currentTest}</div>
                                                                <div><strong>Resistance Test:</strong> {selectedDevice.tests.electrical.resistanceTest}</div>
                                                                <div><strong>Insulation Test:</strong> {selectedDevice.tests.electrical.insulationTest}</div>
                                                                <div><strong>Power Consumption:</strong> {selectedDevice.tests.electrical.powerConsumption}W</div>
                                                                <div><strong>Remarks:</strong> {selectedDevice.tests.electrical.remarks}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Labeling Records */}
                                        {selectedDevice.labelingRecords && selectedDevice.labelingRecords.length > 0 && (
                                            <div>
                                                <h3 className="font-medium mb-3 text-base">Labeling Records</h3>
                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full border border-gray-300 text-xs">
                                                        <thead>
                                                            <tr className="bg-purple-100">
                                                                <th className="border border-gray-300 px-2 py-1">Status</th>
                                                                <th className="border border-gray-300 px-2 py-1">Details</th>
                                                                <th className="border border-gray-300 px-2 py-1">Performed By</th>
                                                                <th className="border border-gray-300 px-2 py-1">Date</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {selectedDevice.labelingRecords.map((record, idx) => (
                                                                <tr key={idx}>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.status}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.details}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.performedBy}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.date}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}

                                        {/* Packing Records */}
                                        {selectedDevice.packingRecords && selectedDevice.packingRecords.length > 0 && (
                                            <div>
                                                <h3 className="font-medium mb-3 text-base">Packing Records</h3>
                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full border border-gray-300 text-xs">
                                                        <thead>
                                                            <tr className="bg-indigo-100">
                                                                <th className="border border-gray-300 px-2 py-1">Status</th>
                                                                <th className="border border-gray-300 px-2 py-1">Details</th>
                                                                <th className="border border-gray-300 px-2 py-1">Performed By</th>
                                                                <th className="border border-gray-300 px-2 py-1">Date</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {selectedDevice.packingRecords.map((record, idx) => (
                                                                <tr key={idx}>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.status}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.details}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.performedBy}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.date}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}

                                        {/* Observation Reports */}
                                        {selectedDevice.observationReports && selectedDevice.observationReports.length > 0 && (
                                            <div>
                                                <h3 className="font-medium mb-3 text-base">Observation Reports</h3>
                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full border border-gray-300 text-xs">
                                                        <thead>
                                                            <tr className="bg-yellow-100">
                                                                <th className="border border-gray-300 px-2 py-1">Issue ID</th>
                                                                <th className="border border-gray-300 px-2 py-1">Type</th>
                                                                <th className="border border-gray-300 px-2 py-1">Description</th>
                                                                <th className="border border-gray-300 px-2 py-1">Status</th>
                                                                <th className="border border-gray-300 px-2 py-1">Created</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {selectedDevice.observationReports.map((report, idx) => (
                                                                <tr key={idx}>
                                                                    <td className="border border-gray-300 px-2 py-1">{report.issueId}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{report.issueType}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{report.issueDescription}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{report.status}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{new Date(report.createdAt).toLocaleDateString()}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}

                                        {/* Rework Records */}
                                        {selectedDevice.reworkRecords && selectedDevice.reworkRecords.length > 0 && (
                                            <div>
                                                <h3 className="font-medium mb-3 text-base">Rework Records</h3>
                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full border border-gray-300 text-xs">
                                                        <thead>
                                                            <tr className="bg-red-100">
                                                                <th className="border border-gray-300 px-2 py-1">Status</th>
                                                                <th className="border border-gray-300 px-2 py-1">Action</th>
                                                                <th className="border border-gray-300 px-2 py-1">Details</th>
                                                                <th className="border border-gray-300 px-2 py-1">Performed By</th>
                                                                <th className="border border-gray-300 px-2 py-1">Date</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {selectedDevice.reworkRecords.map((record, idx) => (
                                                                <tr key={idx}>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.status}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.action}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.reworkDetails}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.performedBy}</td>
                                                                    <td className="border border-gray-300 px-2 py-1">{record.date}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

{/* export default BatchManager; */ }