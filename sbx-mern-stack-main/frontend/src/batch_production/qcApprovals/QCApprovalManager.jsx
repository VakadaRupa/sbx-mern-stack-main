import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBatch } from '../../context/BatchContext';
import { api } from '../../services/api';
import { Table } from '../batch/Table';
import { CustomButton, CustomInput, CustomSelect } from '../../components';

const QC_APPROVAL_OPTIONS = [
  { value: 'Passed', label: 'Passed' },
  { value: 'Failed', label: 'Failed' },
  { value: 'Rework', label: 'Rework' },
  { value: 'Hold', label: 'Hold' },
  { value: 'Pending', label: 'Pending' },
];

const COLUMNS = [
  { key: 'batchNumber', label: 'Batch Number' },
  { key: 'totalUnitsProduced', label: 'Units Produced' },
  { key: 'totalUnitsPassed', label: 'Units Passed' },
  { key: 'totalFailedUnits', label: 'Failed Units' },
  { key: 'qcApproval', label: 'QC Approval' },
  { key: 'approvedBy', label: 'Approved By' },
  { key: 'approvalDate', label: 'Approval Date' },
];

const DEFAULT_FORM = {
  batchNumber: '',
  totalUnitsProduced: '',
  totalUnitsPassed: '',
  totalFailedUnits: '',
  qcApproval: '',
  approvedBy: '',
  approvalDate: '',
};

export const QCApprovalManager = () => {
  const { token } = useAuth();
  const { batchOptions } = useBatch();
  const { record_id } = useParams();
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const fetchRecords = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    if (!token) {
      setError('Unauthorized: missing token.');
      setLoading(false);
      return;
    }

    try {
      const resp = await api.records.listQCApprovals(token);
      if (Array.isArray(resp)) setRecords(resp);
      else if (resp.success) setRecords(resp.data || []);
      else setError(resp.error || 'Failed fetching QC approvals');
    } catch (err) {
      setError('Fetch failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDetail = async (id) => {
    setDetailLoading(true);
    setError('');

    if (!token) {
      setError('Unauthorized: missing token.');
      setDetailLoading(false);
      return;
    }

    try {
      const resp = await api.records.getQCApproval(token, id);
      if (resp.success) setSelected(resp.data || null);
      else setError(resp.error || 'Failed fetching detail');
    } catch (err) {
      setError('Detail fetch failed: ' + err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => { fetchRecords(); }, [token]);

  useEffect(() => {
    if (record_id) fetchDetail(record_id);
    else { setSelected(null); setDetailLoading(false); }
  }, [token, record_id]);

  const updateForm = (key, value) => setFormData((prev) => ({ ...prev, [key]: value }));

  const openCreate = () => {
    setShowForm(true);
    setIsEditing(false);
    setEditingId(null);
    setSelected(null);
    setFormData(DEFAULT_FORM);
    setError('');
    setSuccess('');
  };

  const openEdit = (rowIndex) => {
    const row = records[rowIndex];
    if (!row) return;

    setSelected(null);
    setShowForm(true);
    setIsEditing(true);
    setEditingId(row.id || row._id);
    setFormData({
      batchNumber: row.batchNumber || '',
      totalUnitsProduced: row.totalUnitsProduced || '',
      totalUnitsPassed: row.totalUnitsPassed || '',
      totalFailedUnits: row.totalFailedUnits || '',
      qcApproval: row.qcApproval || '',
      approvedBy: row.approvedBy || '',
      approvalDate: row.approvalDate || '',
    });
    setError('');
    setSuccess('');
  };

  const openView = (rowIndex) => {
    const row = records[rowIndex];
    if (!row) return;
    setShowForm(false);
    setIsEditing(false);
    setEditingId(null);
    setSelected(row);
    setError('');
    setSuccess('');
  };

  const cancel = () => {
    setShowForm(false);
    setSelected(null);
    setIsEditing(false);
    setEditingId(null);
    setFormData(DEFAULT_FORM);
    setError('');
    setSuccess('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.batchNumber || !formData.totalUnitsProduced || !formData.totalUnitsPassed || !formData.qcApproval) {
      setError('Batch number, total units produced, total units passed, and QC approval status are required.');
      return;
    }

    try {
      let resp;
      if (isEditing && editingId) resp = await api.records.updateQCApproval(token, editingId, formData);
      else resp = await api.records.createQCApproval(token, formData);

      if (resp.success) {
        setSuccess(isEditing ? 'QC approval updated.' : 'QC approval created.');
        cancel();
        fetchRecords();
      } else {
        setError(resp.error || 'Save failed');
      }
    } catch (err) {
      setError('Save failed: ' + err.message);
    }
  };

  const deleteRow = async (rowIndex) => {
    const row = records[rowIndex];
    if (!row) return;
    const id = row.id || row._id;
    if (!window.confirm('Delete QC approval record?')) return;

    try {
      const resp = await api.records.deleteQCApproval(token, id);
      if (resp.success) {
        setSuccess('QC approval deleted.');
        fetchRecords();
      } else {
        setError(resp.error || 'Delete failed');
      }
    } catch (err) {
      setError('Delete failed: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="w-full max-w-full px-2 sm:px-4 lg:px-6 mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
          <h1 className="text-xl sm:text-2xl font-bold">QC Approvals</h1>
          <div className='flex flex-col sm:flex-row gap-2 w-full sm:w-auto'>
            <CustomButton type="button" onClick={fetchRecords} variant="secondary" className="w-full sm:w-auto">Refresh</CustomButton>
            <CustomButton type="button" onClick={openCreate} variant="primary" className="w-full sm:w-auto">+ Create QC Approval</CustomButton>
          </div>
        </div>

        {error && <div className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
        {success && <div className="mb-3 rounded border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>}

        {showForm && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-6">
            <h2 className="text-lg font-semibold mb-4">{isEditing ? 'Edit QC Approval' : 'New QC Approval'}</h2>
            <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CustomSelect label="Batch Number" options={batchOptions} value={formData.batchNumber} onChange={(e) => updateForm('batchNumber', e.target.value)} required />
              <CustomInput label="Total Units Produced" type="number" value={formData.totalUnitsProduced} onChange={(e) => updateForm('totalUnitsProduced', e.target.value)} required />
              <CustomInput label="Total Units Passed" type="number" value={formData.totalUnitsPassed} onChange={(e) => updateForm('totalUnitsPassed', e.target.value)} required />
              <CustomInput label="Total Failed Units" type="number" value={formData.totalFailedUnits} onChange={(e) => updateForm('totalFailedUnits', e.target.value)} />
              <CustomSelect
                label="QC Approval"
                options={QC_APPROVAL_OPTIONS}
                value={formData.qcApproval}
                onChange={(e) => updateForm('qcApproval', e.target.value)}
                required
                placeholder="Select QC approval status"
              />
              <CustomInput label="Approved By" value={formData.approvedBy} onChange={(e) => updateForm('approvedBy', e.target.value)} />
              <CustomInput label="Approval Date" type="date" value={formData.approvalDate} onChange={(e) => updateForm('approvalDate', e.target.value)} />
              <div className="md:col-span-2 flex gap-2 justify-end">
                <CustomButton type="button" onClick={cancel} variant="secondary">Cancel</CustomButton>
                <CustomButton type="submit" variant="primary">{isEditing ? 'Update' : 'Create'}</CustomButton>
              </div>
            </form>
          </div>
        )}

        {!showForm && !selected && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-3 text-xs sm:text-sm md:text-base">
            {loading ? (
              <p>Loading QC approvals...</p>
            ) : records.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p className="mb-4">No QC approvals found</p>
                <CustomButton type="button" onClick={openCreate} variant="primary">Create First Record</CustomButton>
              </div>
            ) : (
              <Table columns={COLUMNS} data={records} onViewRow={openView} onEditRow={openEdit} onDeleteRow={deleteRow} />
            )}
          </div>
        )}

        {selected && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6 mt-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">QC Approval Details</h2>
              <button 
                onClick={() => setSelected(null)} 
                className="text-gray-400 hover:text-gray-600 text-2xl font-light"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {Object.entries(selected).map(([key, value]) => (
                <div key={key} className="border-l-4 border-indigo-600 pl-4">
                  <label className="text-xs uppercase tracking-wider font-semibold text-gray-500">{key}</label>
                  <p className="text-gray-700 font-medium text-sm md:text-base break-words mt-1">{typeof value === 'object' ? JSON.stringify(value, null, 2) : value}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button onClick={() => setSelected(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md font-medium hover:bg-gray-200 transition-colors duration-150">Back</button>
              <button onClick={() => openEdit(records.findIndex((d) => (d.id || d._id) === (selected.id || selected._id)))} className="px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 transition-colors duration-150">Edit Record</button>
            </div>
          </div>
        )}

        {record_id && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6 mt-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">QC Approval Details</h2>
            {detailLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-gray-500 text-lg">Loading record details...</div>
              </div>
            ) : selected ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {Object.entries(selected).map(([key, value]) => (
                    <div key={key} className="border-l-4 border-indigo-600 pl-4">
                      <label className="text-xs uppercase tracking-wider font-semibold text-gray-500">{key}</label>
                      <p className="text-gray-700 font-medium text-sm md:text-base break-words mt-1">{typeof value === 'object' ? JSON.stringify(value, null, 2) : value}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button type="button" onClick={() => navigate('/qc-approvals')} className="px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 transition-colors duration-150">← Back to List</button>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No QC approval found for ID: {record_id}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};