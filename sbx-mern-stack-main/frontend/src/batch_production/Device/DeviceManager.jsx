import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBatch } from '../../context/BatchContext';
import { api } from '../../services/api';
import { Table } from './Table';
import { CreateDevice } from './CreateDevice';
import { CustomButton, CustomInput, CustomTextarea } from '../../components';

const DEVICE_COLUMNS = [
    { key: 'deviceId', label: 'Device ID' },
    { key: 'batchNumber', label: 'Batch Number' },
    { key: 'serialNumber', label: 'Serial Number' },
];

export const DeviceManager = () => {
    const { token } = useAuth();
    const { batchOptions } = useBatch();
    const { record_id } = useParams();
    const navigate = useNavigate();

    const defaultDeviceForm = {
        deviceId: '',
        batchNumber: '',
        serialNumber: '',
        workflowStatus: '',
        deviceMaterial: '',
        PCB: '',
        enclosure: '',
        display: '',
        rubber: '',
        date: '',
        approveBy: '',
        remarks: '',
    };

    const [devices, setDevices] = useState([]);
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [showCreate, setShowCreate] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingDeviceId, setEditingDeviceId] = useState(null);
    const [deviceForm, setDeviceForm] = useState(defaultDeviceForm);
    const [deviceTests, setDeviceTests] = useState([]);
    const [testsLoading, setTestsLoading] = useState(false);
    const [showDeviceMaterialForm, setShowDeviceMaterialForm] = useState(false);
    const [deviceMaterialForm, setDeviceMaterialForm] = useState({
        batchNumber: '',
        deviceId: '',
        serialNumber: '',
        PCB: '',
        enclosure: '',
        display: '',
        rubber: '',
        date: '',
        approveBy: '',
        remarks: '',
    });
    const [deviceMaterials, setDeviceMaterials] = useState([]);
    const [materialsLoading, setMaterialsLoading] = useState(false);
    const [editingMaterialId, setEditingMaterialId] = useState(null);


    const fetchDevices = async () => {
        if (!token) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError('');

        try {
            const resp = await api.records.listDevices(token);
            if (Array.isArray(resp)) {
                setDevices(resp);
            } else if (resp.success) {
                setDevices(resp.data || []);
            } else {
                setError(resp.error || 'Failed fetching devices');
            }
        } catch (err) {
            setError('Fetch devices failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchBatches = async () => {
        if (!token) return;

        try {
            const resp = await api.records.listBatches(token);
            if (Array.isArray(resp)) {
                setBatchOptions(resp.map(batch => ({ value: batch.batchNumber, label: batch.batchNumber })));
            } else if (resp.success && Array.isArray(resp.data)) {
                setBatchOptions(resp.data.map(batch => ({ value: batch.batchNumber, label: batch.batchNumber })));
            }
        } catch (err) {
            console.error('Fetch batches failed:', err.message);
        }
    };

    const fetchDeviceTests = async (deviceId) => {
        if (!token || !deviceId) {
            setDeviceTests([]);
            return;
        }

        setTestsLoading(true);
        try {
            const resp = await api.records.listTests(token, null, deviceId);
            const tests = Array.isArray(resp) ? resp : resp.success ? resp.data || [] : [];
            setDeviceTests(tests);
            console.debug('Device tests loaded:', deviceId, tests);

            if (!Array.isArray(resp) && resp && !resp.success) {
                setError(resp.error || 'Failed fetching device tests');
            }
        } catch (err) {
            setError('Fetch device tests failed: ' + err.message);
            setDeviceTests([]);
        } finally {
            setTestsLoading(false);
        }
    };

    const fetchDeviceMaterials = async (deviceId) => {
        if (!token || !deviceId) {
            setDeviceMaterials([]);
            return;
        }

        setMaterialsLoading(true);
        try {
            const resp = await api.records.listDeviceMaterials(token, deviceId);
            const materials = Array.isArray(resp) ? resp : resp.success ? resp.data || [] : [];
            setDeviceMaterials(materials);
            console.debug('Device materials loaded:', deviceId, materials);

            if (!Array.isArray(resp) && resp && !resp.success) {
                setError(resp.error || 'Failed fetching device materials');
            }
        } catch (err) {
            setError('Fetch device materials failed: ' + err.message);
            setDeviceMaterials([]);
        } finally {
            setMaterialsLoading(false);
        }
    };

    const handleDeviceMaterialFormChange = (key, value) => {
        setDeviceMaterialForm((prev) => ({ ...prev, [key]: value }));
    };

    const resetDeviceMaterialForm = () => {
        setDeviceMaterialForm({
            batchNumber: selectedDevice?.batchNumber || '',
            deviceId: selectedDevice?.deviceId || '',
            serialNumber: selectedDevice?.serialNumber || '',
            PCB: '',
            enclosure: '',
            display: '',
            rubber: '',
            date: '',
            approveBy: '',
            remarks: '',
        });
        setEditingMaterialId(null);
        setShowDeviceMaterialForm(false);
    };

    const handleSubmitDeviceMaterial = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        const payload = {
            ...deviceMaterialForm,
            batchNumber: selectedDevice?.batchNumber || deviceMaterialForm.batchNumber,
            deviceId: selectedDevice?.deviceId || deviceMaterialForm.deviceId,
        };

        if (!token) {
            setError('Unauthorized: missing token.');
            return;
        }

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
                fetchDeviceMaterials(selectedDevice?.deviceId);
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
            batchNumber: record.batchNumber || selectedDevice?.batchNumber || '',
            deviceId: record.deviceId || selectedDevice?.deviceId || '',
            serialNumber: record.serialNumber || selectedDevice?.serialNumber || '',
            PCB: record.PCB || '',
            enclosure: record.enclosure || '',
            display: record.display || '',
            rubber: record.rubber || '',
            date: record.date || '',
            approveBy: record.approveBy || '',
            remarks: record.remarks || '',
        });
        setShowDeviceMaterialForm(true);
    };

    const handleDeleteDeviceMaterial = async (materialId) => {
        if (!token || !materialId) return;

        if (!confirm('Are you sure you want to delete this device material record?')) return;

        try {
            const resp = await api.records.deleteDeviceMaterial(token, materialId);
            if (resp.success) {
                setMessage('Device material deleted successfully.');
                fetchDeviceMaterials(selectedDevice?.deviceId);
            } else {
                setError(resp.error || 'Failed to delete device material.');
            }
        } catch (err) {
            setError('Failed to delete device material: ' + err.message);
        }
    };

    const fetchDeviceDetail = async (deviceId) => {
        setDetailLoading(true);
        setSelectedDevice(null);
        setDeviceTests([]);
        setDeviceMaterials([]);
        setError('');

        if (!token) {
            setError('Unauthorized: missing token.');
            setDetailLoading(false);
            return;
        }

        try {
            const resp = await api.records.getDevice(token, deviceId);
            if (resp.success) {
                const device = resp.data || null;
                setSelectedDevice(device);
                const fetchDeviceId = device?.deviceId || deviceId;
                await fetchDeviceTests(fetchDeviceId);
                await fetchDeviceMaterials(fetchDeviceId);
            } else {
                setError(resp.error || 'Failed fetching device detail');
            }
        } catch (err) {
            setError('Fetch device detail failed: ' + err.message);
        } finally {
            setDetailLoading(false);
        }
    };

    useEffect(() => {
        fetchDevices();
    }, [token]);

    useEffect(() => {
        if (record_id) {
            fetchDeviceDetail(record_id);
        } else {
            setSelectedDevice(null);
            setDeviceTests([]);
            setDeviceMaterials([]);
            setDetailLoading(false);
        }
    }, [token, record_id]);

    const handleViewRow = async (rowIndex) => {
        const row = devices[rowIndex];
        if (!row) return;

        const recordId = row.id || row._id;
        if (!recordId) {
            setError('Cannot view device details without record ID.');
            return;
        }

        setShowCreate(false);
        setIsEditing(false);
        setEditingDeviceId(null);
        setError('');
        setMessage('');

        await fetchDeviceDetail(recordId);
        navigate(`/batch-test/devices/${recordId}`);
    };

    const handleDeviceChange = (key, value) => {
        setDeviceForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleCreateDevice = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (!deviceForm.deviceId || !deviceForm.batchNumber || !deviceForm.serialNumber) {
            setError('Device ID, Batch Number, and Serial Number are required.');
            return;
        }

        if (!token) {
            setError('Unauthorized: missing token.');
            return;
        }

        try {
            const resp = await api.records.createDevice(token, deviceForm);
            if (resp.success) {
                const hasMaterialData = deviceForm.deviceMaterial || deviceForm.PCB || deviceForm.enclosure || deviceForm.display || deviceForm.rubber || deviceForm.approveBy || deviceForm.remarks;
                if (hasMaterialData) {
                    const materialPayload = {
                        batchNumber: deviceForm.batchNumber,
                        deviceId: deviceForm.deviceId,
                        serialNumber: deviceForm.serialNumber,
                        deviceMaterial: deviceForm.deviceMaterial,
                        PCB: deviceForm.PCB,
                        enclosure: deviceForm.enclosure,
                        display: deviceForm.display,
                        rubber: deviceForm.rubber,
                        date: deviceForm.date,
                        approveBy: deviceForm.approveBy,
                        remarks: deviceForm.remarks,
                    };
                    await api.records.createDeviceMaterial(token, materialPayload);
                }

                setMessage('Device created successfully.');
                setDeviceForm(defaultDeviceForm);
                setShowCreate(false);
                fetchDevices();
            } else {
                setError(resp.error || 'Failed creating device.');
            }
        } catch (err) {
            setError('Create device failed: ' + err.message);
        }
    };

    const handleCancelCreate = () => {
        setShowCreate(false);
        setDeviceForm(defaultDeviceForm);
        setError('');
        setMessage('');
    };

    const handleEditRow = (rowIndex) => {
        const row = devices[rowIndex];
        if (!row) return;

        setIsEditing(true);
        setShowCreate(false);
        setError('');
        setMessage('');
        setEditingDeviceId(row.deviceId);
        setDeviceForm({
            deviceId: row.deviceId || '',
            batchNumber: row.batchNumber || '',
            serialNumber: row.serialNumber || '',
            workflowStatus: row.workflowStatus || '',
        });
    };

    const handleUpdateDevice = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (!editingDeviceId) {
            setError('No device selected for edit.');
            return;
        }

        if (!deviceForm.deviceId || !deviceForm.batchNumber || !deviceForm.serialNumber) {
            setError('Device ID, Batch Number, and Serial Number are required.');
            return;
        }

        if (!token) {
            setError('Unauthorized: missing token.');
            return;
        }

        try {
            const resp = await api.records.updateDevice(token, editingDeviceId, deviceForm);
            if (resp.success) {
                setMessage('Device updated successfully.');
                setDeviceForm(defaultDeviceForm);
                setShowCreate(false);
                setIsEditing(false);
                setEditingDeviceId(null);
                fetchDevices();
            } else {
                setError(resp.error || 'Failed updating device.');
            }
        } catch (err) {
            setError('Update device failed: ' + err.message);
        }
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditingDeviceId(null);
        setDeviceForm(defaultDeviceForm);
        setError('');
        setMessage('');
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="w-full max-w-full px-2 sm:px-4 lg:px-6 mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                    <h1 className="text-xl sm:text-2xl font-bold">Device Management</h1>
                    <div className='flex flex-col sm:flex-row gap-2 w-full sm:w-auto'>
                        <CustomButton
                            type="button"
                            onClick={fetchDevices}
                            variant="secondary"
                            className="w-full sm:w-auto"
                        >
                            Refresh
                        </CustomButton>
                    </div>
                </div>

                {message && <div className="mb-3 rounded border border-green-200 bg-green-50 p-3 text-green-700">{message}</div>}
                {error && <div className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}



                {(showCreate || isEditing) && (
                    <CreateDevice
                        formData={deviceForm}
                        onChange={handleDeviceChange}
                        onSubmit={isEditing ? handleUpdateDevice : handleCreateDevice}
                        onCancel={isEditing ? handleCancelEdit : handleCancelCreate}
                        error={error}
                        title={isEditing ? 'Edit Device' : 'New Device'}
                        submitLabel={isEditing ? 'Update Device' : 'Save Device'}
                        batchOptions={batchOptions}
                    />
                )}

                {!(showCreate || isEditing || record_id) && (
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-3 mb-4 text-xs sm:text-sm md:text-base">
                        {loading ? <p>Loading devices...</p> : <Table columns={DEVICE_COLUMNS} data={devices} onViewRow={handleViewRow} onEditRow={handleEditRow} />}
                    </div>
                )}

                {(record_id || selectedDevice) && (
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                        <h2 className="text-xl font-semibold mb-3">Device Detail</h2>
                        {detailLoading ? (
                            <p>Loading detail...</p>
                        ) : selectedDevice ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div><strong>Device ID:</strong> {selectedDevice.deviceId || 'N/A'}</div>
                                    <div><strong>Batch Number:</strong> {selectedDevice.batchNumber || 'N/A'}</div>
                                    <div><strong>Serial Number:</strong> {selectedDevice.serialNumber || 'N/A'}</div>
                                    <div><strong>Workflow Status:</strong> {selectedDevice.workflowStatus || 'N/A'}</div>
                                </div>

                                <div className="mt-6">
                                    <h3 className="text-lg font-semibold mb-2">Tests for this Device</h3>
                                    {testsLoading ? (
                                        <p>Loading tests...</p>
                                    ) : deviceTests.length > 0 ? (
                                        <>
                                            <div className="overflow-x-auto border rounded">
                                                <table className="min-w-full text-left text-sm">
                                                    <thead className="bg-gray-100">
                                                        <tr>
                                                            <th className="px-3 py-2">Category</th>
                                                            <th className="px-3 py-2">Status</th>
                                                            <th className="px-3 py-2">Tested By</th>
                                                            <th className="px-3 py-2">Date</th>
                                                            <th className="px-3 py-2">Remarks</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {deviceTests.map((tst) => (
                                                            <tr key={tst.id || tst._id} className="border-t">
                                                                <td className="px-3 py-2">{tst.testCategory || '-'}</td>
                                                                <td className="px-3 py-2">{tst.testStatus || '-'}</td>
                                                                <td className="px-3 py-2">{tst.testedBy || '-'}</td>
                                                                <td className="px-3 py-2">{tst.date || '-'}</td>
                                                                <td className="px-3 py-2">{tst.remarks || '-'}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>

                                            <div className="mt-4 bg-gray-50 border border-gray-200 rounded p-3">
                                                <h4 className="text-md font-semibold mb-2">Full Test Payloads</h4>
                                                <div className="space-y-3">
                                                    {deviceTests.map((tst) => {
                                                        const testCategory = (tst.testCategory || 'Unknown').toLowerCase();
                                                        let categoryFields = [];

                                                        // Define category-specific fields
                                                        if (testCategory === 'system') {
                                                            categoryFields = [
                                                                { label: 'System Integration Test', key: 'systemIntegrationTest' },
                                                                { label: 'Load Test Result', key: 'loadTestResult' },
                                                                { label: 'Network Test', key: 'networkTest' },
                                                                { label: 'Stability Test Duration', key: 'stabilityTestDuration' },
                                                                { label: 'Final System Status', key: 'finalSystemStatus' },
                                                            ];
                                                        } else if (testCategory === 'functional') {
                                                            categoryFields = [
                                                                { label: 'Firmware Version', key: 'firmwareVersion' },
                                                                { label: 'Boot Test', key: 'bootTest' },
                                                                { label: 'Sensor Test', key: 'sensorTest' },
                                                                { label: 'Button Test', key: 'buttonTest' },
                                                                { label: 'Communication Test', key: 'communicationTest' },
                                                                { label: 'Display Test', key: 'displayTest' },
                                                            ];
                                                        } else if (testCategory === 'assembly') {
                                                            categoryFields = [
                                                                { label: 'Mechanical Assembly Status', key: 'mechanicalAssemblyStatus' },
                                                                { label: 'Connector Check', key: 'connectorCheck' },
                                                                { label: 'Component Mounting', key: 'componentMounting' },
                                                                { label: 'Screw Tightness', key: 'screwTightness' },
                                                            ];
                                                        } else if (testCategory === 'electrical') {
                                                            categoryFields = [
                                                                { label: 'Voltage Test', key: 'voltageTest' },
                                                                { label: 'Current Test', key: 'currentTest' },
                                                                { label: 'Resistance Test', key: 'resistanceTest' },
                                                                { label: 'Insulation Test', key: 'insulationTest' },
                                                                { label: 'Power Consumption', key: 'powerConsumption' },
                                                            ];
                                                        }

                                                        return (
                                                            <div key={tst.id || tst._id} className="border rounded bg-white p-3">
                                                                <div className="mb-2">
                                                                    <span className="font-medium">{tst.testCategory || 'Unknown'}</span>
                                                                    <span className="ml-3 px-2 py-1 text-xs rounded-full bg-indigo-100 text-indigo-700">{tst.testStatus || 'Unknown'}</span>
                                                                </div>
                                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                                                    <div><strong>Batch Number:</strong> {tst.batchNumber || '-'}</div>
                                                                    <div><strong>Tested By:</strong> {tst.testedBy || '-'}</div>
                                                                    <div><strong>Date:</strong> {tst.date || '-'}</div>
                                                                    <div><strong>Result:</strong> {tst.testStatus || tst.result || '-'}</div>
                                                                    <div><strong>Device ID:</strong> {tst.deviceId || '-'}</div>
                                                                    <div><strong>ID:</strong> {tst.id || tst._id || '-'}</div>
                                                                </div>

                                                                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                                                                    {categoryFields.map((field) => (
                                                                        <div key={field.key}>
                                                                            <strong>{field.label}:</strong> {tst[field.key] || '-'}
                                                                        </div>
                                                                    ))}
                                                                </div>

                                                                <div className="mt-2 text-sm">
                                                                    <div><strong>Remarks:</strong> {tst.remarks || '-'}</div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <p className="text-gray-500">No tests found for this device.</p>
                                    )}
                                </div>

                                <div className="mt-6">
                                    <div className="mb-2">
                                        <h3 className="text-lg font-semibold">Device Materials</h3>
                                    </div>

                                    {materialsLoading ? (
                                        <p>Loading materials...</p>
                                    ) : deviceMaterials.length > 0 ? (
                                        <>
                                            <div className="overflow-x-auto border rounded">
                                                <table className="min-w-full text-left text-sm">
                                                    <thead className="bg-gray-100">
                                                        <tr>
                                                            <th className="px-3 py-2">Device ID</th>
                                                            <th className="px-3 py-2">Serial</th>
                                                            <th className="px-3 py-2">PCB</th>
                                                            <th className="px-3 py-2">Enclosure</th>
                                                            <th className="px-3 py-2">Display</th>
                                                            <th className="px-3 py-2">Rubber</th>
                                                            <th className="px-3 py-2">Approved By</th>
                                                            <th className="px-3 py-2">Date</th>
                                                            <th className="px-3 py-2">Remarks</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {deviceMaterials.map((mat) => (
                                                            <tr key={mat.id || mat._id} className="border-t">
                                                                <td className="px-3 py-2">{mat.deviceId || '-'}</td>
                                                                <td className="px-3 py-2">{mat.serialNumber || '-'}</td>
                                                                <td className="px-3 py-2">{mat.PCB || '-'}</td>
                                                                <td className="px-3 py-2">{mat.enclosure || '-'}</td>
                                                                <td className="px-3 py-2">{mat.display || '-'}</td>
                                                                <td className="px-3 py-2">{mat.rubber || '-'}</td>
                                                                <td className="px-3 py-2">{mat.approveBy || '-'}</td>
                                                                <td className="px-3 py-2">{mat.date || '-'}</td>
                                                                <td className="px-3 py-2">{mat.remarks || '-'}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </>
                                    ) : (
                                        <p className="text-gray-500">No materials found for this device.</p>
                                    )}
                                </div>
                            </>
                        ) : (
                            <p>No device detail found for ID: {record_id}</p>
                        )}
                        <button
                            type="button"
                            onClick={() => navigate('/batch-test/devices')}
                            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500"
                        >
                            Back to Devices
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
