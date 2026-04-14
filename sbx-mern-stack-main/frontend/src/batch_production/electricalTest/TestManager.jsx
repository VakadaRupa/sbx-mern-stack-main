import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBatch } from '../../context/BatchContext';
import { api } from '../../services/api';
import { Table } from '../batch/Table';
import { CustomButton, CustomInput, CustomSelect } from '../../components';

const TEST_COLUMNS = [
    { key: 'testId', label: 'Test ID' },
    { key: 'deviceId', label: 'Device ID' },
    { key: 'batchNumber', label: 'Batch Number' },
    { key: 'testCategory', label: 'Category' },
    { key: 'testStatus', label: 'Status' },
    { key: 'date', label: 'Date' },
];

const DEFAULT_TEST_FORM = {
    batchNumber: '',
    deviceId: '',
    testCategory: '',
    testStatus: '',
    testedBy: '',
    date: '',
    remarks: '',
    pcbVersion: '',
    inputVoltage: '',
    outputVoltage: '',
    currentConsumption: '',
    continuityTest: '',
    shortCircuitCheck: ''
};

export const TestManager = () => {
    const { token } = useAuth();
    const { batchOptions } = useBatch();
    const { record_id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const categoryFilter = useMemo(() => {
        if (location.pathname.includes('/electrical-tests')) return 'Electrical';
        if (location.pathname.includes('/assembly-tests')) return 'Assembly';
        if (location.pathname.includes('/functional-tests')) return 'Functional';
        if (location.pathname.includes('/system-tests')) return 'System';
        return null;
    }, [location.pathname]);

    const [tests, setTests] = useState([]);
    const [selectedTest, setSelectedTest] = useState(null);
    const [viewingTest, setViewingTest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingTestId, setEditingTestId] = useState(null);
    const [formData, setFormData] = useState(DEFAULT_TEST_FORM);

    const fetchTests = async () => {
        setLoading(true);
        setError('');
        setSuccess('');

        if (!token) {
            setError('Unauthorized: missing token.');
            setLoading(false);
            return;
        }

        try {
            const resp = await api.records.listTests(token, categoryFilter);
            if (Array.isArray(resp)) {
                setTests(resp);
            } else if (resp.success) {
                setTests(resp.data || []);
            } else {
                setError(resp.error || 'Failed fetching tests');
            }
        } catch (err) {
            setError('Fetch tests failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchTestDetail = async (testId) => {
        setDetailLoading(true);
        setSelectedTest(null);
        setError('');

        if (!token) {
            setError('Unauthorized: missing token.');
            setDetailLoading(false);
            return;
        }

        try {
            const resp = await api.records.getTest(token, testId);
            if (resp.success) {
                setSelectedTest(resp.data || null);
            } else {
                setError(resp.error || 'Failed fetching test detail');
            }
        } catch (err) {
            setError('Fetch test detail failed: ' + err.message);
        } finally {
            setDetailLoading(false);
        }
    };

    useEffect(() => {
        fetchTests();
    }, [token, categoryFilter]);

    useEffect(() => {
        if (record_id) {
            fetchTestDetail(record_id);
        } else {
            setSelectedTest(null);
            setDetailLoading(false);
        }
    }, [token, record_id]);

    const handleInputChange = (key, value) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    const openCreateForm = () => {
        setShowForm(true);
        setIsEditing(false);
        setEditingTestId(null);
        setFormData(DEFAULT_TEST_FORM);
        setError('');
        setSuccess('');
    };

    const openEditForm = (rowIndex) => {
        const row = tests[rowIndex];
        if (!row) return;

        setViewingTest(null);
        setShowForm(true);
        setIsEditing(true);
        setEditingTestId(row.id || row.testId || row._id);
        setFormData({
            batchNumber: row.batchNumber || '',
            deviceId: row.deviceId || '',
            testCategory: row.testCategory || '',
            testStatus: row.testStatus || '',
            testedBy: row.testedBy || '',
            date: row.date || '',
            remarks: row.remarks || '',
            pcbVersion: row.pcbVersion || '',
            inputVoltage: row.inputVoltage || '',
            outputVoltage: row.outputVoltage || '',
            currentConsumption: row.currentConsumption || '',
            continuityTest: row.continuityTest || '',
            shortCircuitCheck: row.shortCircuitCheck || '',
        });
        setError('');
        setSuccess('');
    };

    const openViewDetail = (rowIndex) => {
        const row = tests[rowIndex];
        if (!row) return;

        setShowForm(false);
        setIsEditing(false);
        setEditingTestId(null);
        setViewingTest(row);
        setError('');
        setSuccess('');
    };

    const handleCancelForm = () => {
        setShowForm(false);
        setViewingTest(null);
        setIsEditing(false);
        setEditingTestId(null);
        setFormData(DEFAULT_TEST_FORM);
        setError('');
        setSuccess('');
    };

    const handleSubmitForm = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!formData.batchNumber || !formData.deviceId || !formData.testCategory) {
            setError('batchNumber, deviceId and testCategory are required.');
            return;
        }

        try {
            let resp;
            if (isEditing && editingTestId) {
                resp = await api.records.updateTest(token, editingTestId, formData);
            } else {
                resp = await api.records.createTest(token, formData);
            }

            if (resp.success) {
                setSuccess(isEditing ? 'Test updated successfully.' : 'Test created successfully.');
                handleCancelForm();
                fetchTests();
            } else {
                setError(resp.error || 'Failed saving test');
            }
        } catch (err) {
            setError('Save failed: ' + err.message);
        }
    };

    const handleDeleteRow = async (rowIndex) => {
        const row = tests[rowIndex];
        if (!row) return;
        const id = row.id || row.testId || row._id;

        if (!window.confirm('Delete test record?')) return;

        try {
            const resp = await api.records.deleteTest(token, id);
            if (resp.success) {
                setSuccess('Test deleted successfully.');
                fetchTests();
            } else {
                setError(resp.error || 'Failed deleting test');
            }
        } catch (err) {
            setError('Delete failed: ' + err.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="w-full max-w-full px-2 sm:px-4 lg:px-6 mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                    <h1 className="text-xl sm:text-2xl font-bold">Electrical Test Records</h1>
                    <div className='flex flex-col sm:flex-row gap-2 w-full sm:w-auto'>
                        <CustomButton type="button" onClick={fetchTests} variant="secondary" className="w-full sm:w-auto">
                            Refresh
                        </CustomButton>
                        <CustomButton type="button" onClick={openCreateForm} variant="primary" className="w-full sm:w-auto">
                            + Create Test
                        </CustomButton>
                    </div>
                </div>

                {error && <div className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
                {success && <div className="mb-3 rounded border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>}

                {showForm && (
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-6">
                        <h2 className="text-lg font-semibold mb-4">{isEditing ? 'Edit Test' : 'New Test'}</h2>
                        <form onSubmit={handleSubmitForm} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <CustomSelect label="Batch Number" options={batchOptions} value={formData.batchNumber} onChange={(e) => handleInputChange('batchNumber', e.target.value)} required />
                            <CustomInput label="Device ID" value={formData.deviceId} onChange={(e) => handleInputChange('deviceId', e.target.value)} required />
                            <CustomSelect label="Test Category" value={formData.testCategory} onChange={(e) => handleInputChange('testCategory', e.target.value)} options={[{ value: 'Electrical', label: 'Electrical' },]} required />
                            <CustomSelect label="Test Status" value={formData.testStatus} onChange={(e) => handleInputChange('testStatus', e.target.value)} options={[{ value: 'Pass', label: 'Pass' }, { value: 'Fail', label: 'Fail' }]} />
                            <CustomInput label="Tested By" value={formData.testedBy} onChange={(e) => handleInputChange('testedBy', e.target.value)} />
                            <CustomInput label="Date" type="date" value={formData.date} onChange={(e) => handleInputChange('date', e.target.value)} />
                            <CustomInput label="Remarks" value={formData.remarks} onChange={(e) => handleInputChange('remarks', e.target.value)} />
                            <CustomInput label="PCB Version" value={formData.pcbVersion} onChange={(e) => handleInputChange('pcbVersion', e.target.value)} />
                            <CustomInput label="Input Voltage" value={formData.inputVoltage} onChange={(e) => handleInputChange('inputVoltage', e.target.value)} />
                            <CustomInput label="Output Voltage" value={formData.outputVoltage} onChange={(e) => handleInputChange('outputVoltage', e.target.value)} />
                            <CustomInput label="Current Consumption" value={formData.currentConsumption} onChange={(e) => handleInputChange('currentConsumption', e.target.value)} />
                            <CustomInput label="Continuity Test" value={formData.continuityTest} onChange={(e) => handleInputChange('continuityTest', e.target.value)} />
                            <CustomInput label="Short Circuit Check" value={formData.shortCircuitCheck} onChange={(e) => handleInputChange('shortCircuitCheck', e.target.value)} />

                            <div className="md:col-span-2 flex gap-2 justify-end">
                                <CustomButton type="button" onClick={handleCancelForm} variant="secondary">Cancel</CustomButton>
                                <CustomButton type="submit" variant="primary">{isEditing ? 'Update Test' : 'Create Test'}</CustomButton>
                            </div>
                        </form>
                    </div>
                )}

                {!showForm && !viewingTest && (
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-3 text-xs sm:text-sm md:text-base">
                        {loading ? (
                            <p>Loading tests...</p>
                        ) : (
                            <Table columns={TEST_COLUMNS} data={tests} onViewRow={openViewDetail} onEditRow={openEditForm} onDeleteRow={handleDeleteRow} />
                        )}
                    </div>
                )}

                {viewingTest && (
                    <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6 mt-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">Test Details</h2>
                            <button 
                                onClick={() => setViewingTest(null)} 
                                className="text-gray-400 hover:text-gray-600 text-2xl font-light"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            {Object.entries(viewingTest).map(([key, value]) => (
                                <div key={key} className="border-l-4 border-indigo-600 pl-4">
                                    <label className="text-xs uppercase tracking-wider font-semibold text-gray-500">{key}</label>
                                    <p className="text-gray-700 font-medium text-sm md:text-base break-words mt-1">{typeof value === 'object' ? JSON.stringify(value, null, 2) : value}</p>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-3 pt-4 border-t border-gray-200">
                            <button type="button" onClick={() => setViewingTest(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md font-medium hover:bg-gray-200 transition-colors duration-150">Back</button>
                            <button type="button" onClick={() => openEditForm(tests.findIndex((t) => (t.id || t.testId || t._id) === (viewingTest.id || viewingTest.testId || viewingTest._id)))} className="px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 transition-colors duration-150">Edit Test</button>
                        </div>
                    </div>
                )}

                {record_id && (
                    <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6 mt-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Test Details</h2>
                        {detailLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="text-gray-500 text-lg">Loading test details...</div>
                            </div>
                        ) : selectedTest ? (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    {Object.entries(selectedTest).map(([key, value]) => (
                                        <div key={key} className="border-l-4 border-indigo-600 pl-4">
                                            <label className="text-xs uppercase tracking-wider font-semibold text-gray-500">{key}</label>
                                            <p className="text-gray-700 font-medium text-sm md:text-base break-words mt-1">{typeof value === 'object' ? JSON.stringify(value, null, 2) : value}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex gap-3 pt-4 border-t border-gray-200">
                                    <button type="button" onClick={() => navigate('/electrical-tests')} className="px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 transition-colors duration-150">← Back to List</button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-gray-500 text-lg">No test detail found for ID: {record_id}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
