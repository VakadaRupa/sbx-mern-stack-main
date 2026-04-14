import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBatch } from '../../context/BatchContext';
import { api } from '../../services/api';
import { Table } from '../batch/Table';
import { CustomButton, CustomInput, CustomSelect } from '../../components';

const COLUMNS = [
  { key: 'issueId', label: 'Issue ID' },
  { key: 'batchNumber', label: 'Batch Number' },
  { key: 'deviceId', label: 'Device ID' },
  { key: 'issueType', label: 'Issue Type' },
  { key: 'status', label: 'Status' },
  { key: 'date', label: 'Date' },
];

const DEFAULT_FORM = {
  batchNumber: '',
  deviceId: '',
  issueType: '',
  issueDescription: '',
  rootCause: '',
  recommendedAction: '',
  assignedTo: '',
  status: '',
  date: '',
};

export const ObservationReportManager = () => {
  const { token } = useAuth();
  const { batchOptions } = useBatch();
  const { record_id } = useParams();
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    if (!token) {
      setError('Unauthorized: missing token.');
      setLoading(false);
      return;
    }

    try {
      const resp = await api.records.listObservationReports(token);
      if (Array.isArray(resp)) setReports(resp);
      else if (resp.success) setReports(resp.data || []);
      else setError(resp.error || 'Failed fetching observation reports');
    } catch (err) {
      setError('Fetch observation reports failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchReportDetail = async (id) => {
    setDetailLoading(true);
    setError('');
    if (!token) {
      setError('Unauthorized: missing token.');
      setDetailLoading(false);
      return;
    }
    try {
      const resp = await api.records.getObservationReport(token, id);
      if (resp.success) setSelectedReport(resp.data || null);
      else setError(resp.error || 'Failed fetching report detail');
    } catch (err) {
      setError('Fetch report detail failed: ' + err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, [token]);
  useEffect(() => {
    if (record_id) fetchReportDetail(record_id);
    else { setSelectedReport(null); setDetailLoading(false); }
  }, [token, record_id]);

  const handleInput = (key, value) => setFormData((prev) => ({ ...prev, [key]: value }));

  const openCreate = () => {
    setShowForm(true);
    setIsEditing(false);
    setEditingId(null);
    setSelectedReport(null);
    setFormData(DEFAULT_FORM);
    setError('');
    setSuccess('');
  };

  const openEdit = (rowIndex) => {
    const row = reports[rowIndex];
    if (!row) return;

    setSelectedReport(null);
    setShowForm(true);
    setIsEditing(true);
    setEditingId(row.id || row.issueId || row._id);
    setFormData({
      batchNumber: row.batchNumber || '',
      deviceId: row.deviceId || '',
      issueType: row.issueType || '',
      issueDescription: row.issueDescription || '',
      rootCause: row.rootCause || '',
      recommendedAction: row.recommendedAction || '',
      assignedTo: row.assignedTo || '',
      status: row.status || '',
      date: row.date || '',
    });
    setError('');
    setSuccess('');
  };

  const openView = (rowIndex) => {
    const row = reports[rowIndex];
    if (!row) return;
    setShowForm(false);
    setIsEditing(false);
    setEditingId(null);
    setSelectedReport(row);
    setError('');
    setSuccess('');
  };

  const cancelForm = () => {
    setShowForm(false);
    setSelectedReport(null);
    setIsEditing(false);
    setEditingId(null);
    setFormData(DEFAULT_FORM);
    setError('');
    setSuccess('');
  };

  const submitForm = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.batchNumber || !formData.issueType) {
      setError('Required: batchNumber and issueType.');
      return;
    }

    try {
      let resp;
      if (isEditing && editingId) resp = await api.records.updateObservationReport(token, editingId, formData);
      else resp = await api.records.createObservationReport(token, formData);

      if (resp.success) {
        setSuccess(isEditing ? 'Observation report updated.' : 'Observation report created.');
        cancelForm();
        fetchReports();
      } else {
        setError(resp.error || 'Failed saving observation report');
      }
    } catch (err) {
      setError('Save failed: ' + err.message);
    }
  };

  const deleteRow = async (rowIndex) => {
    const row = reports[rowIndex];
    if (!row) return;
    const id = row.id || row.issueId || row._id;

    if (!window.confirm('Delete observation report?')) return;

    try {
      const resp = await api.records.deleteObservationReport(token, id);
      if (resp.success) {
        setSuccess('Observation report deleted.');
        fetchReports();
      } else {
        setError(resp.error || 'Failed deleting observation report');
      }
    } catch (err) {
      setError('Delete failed: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="w-full max-w-full px-2 sm:px-4 lg:px-6 mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
          <h1 className="text-xl sm:text-2xl font-bold">Observation Reports</h1>
          <div className='flex flex-col sm:flex-row gap-2 w-full sm:w-auto'>
            <CustomButton type="button" onClick={fetchReports} variant="secondary" className="w-full sm:w-auto">Refresh</CustomButton>
            <CustomButton type="button" onClick={openCreate} variant="primary" className="w-full sm:w-auto">+ New Observation Report</CustomButton>
          </div>
        </div>

        {error && <div className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
        {success && <div className="mb-3 rounded border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>}

        {showForm && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-6">
            <h2 className="text-lg font-semibold mb-4">{isEditing ? 'Edit Observation Report' : 'New Observation Report'}</h2>
            <form onSubmit={submitForm} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CustomSelect label="Batch Number" options={batchOptions} value={formData.batchNumber} onChange={(e) => handleInput('batchNumber', e.target.value)} required />
              <CustomInput label="Device ID" value={formData.deviceId} onChange={(e) => handleInput('deviceId', e.target.value)} />
              <CustomInput label="Issue Type" value={formData.issueType} onChange={(e) => handleInput('issueType', e.target.value)} required />
              <CustomInput label="Issue Description" value={formData.issueDescription} onChange={(e) => handleInput('issueDescription', e.target.value)} />
              <CustomInput label="Root Cause" value={formData.rootCause} onChange={(e) => handleInput('rootCause', e.target.value)} />
              <CustomInput label="Recommended Action" value={formData.recommendedAction} onChange={(e) => handleInput('recommendedAction', e.target.value)} />
              <CustomInput label="Assigned To" value={formData.assignedTo} onChange={(e) => handleInput('assignedTo', e.target.value)} />
              <CustomSelect label="Status" value={formData.status} onChange={(e) => handleInput('status', e.target.value)} options={[{ value: 'Open', label: 'Open' }, { value: 'In Progress', label: 'In Progress' }, { value: 'Closed', label: 'Closed' }]} />
              <CustomInput label="Date" type="date" value={formData.date} onChange={(e) => handleInput('date', e.target.value)} />
              <div className="md:col-span-2 flex gap-2 justify-end">
                <CustomButton type="button" onClick={cancelForm} variant="secondary">Cancel</CustomButton>
                <CustomButton type="submit" variant="primary">{isEditing ? 'Update' : 'Create'}</CustomButton>
              </div>
            </form>
          </div>
        )}

        {!showForm && !selectedReport && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-3 text-xs sm:text-sm md:text-base">
            {loading ? <p>Loading reports...</p> : <Table columns={COLUMNS} data={reports} onViewRow={openView} onEditRow={openEdit} onDeleteRow={deleteRow} />}
          </div>
        )}

        {selectedReport && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6 mt-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Observation Report Details</h2>
              <button 
                onClick={() => setSelectedReport(null)} 
                className="text-gray-400 hover:text-gray-600 text-2xl font-light"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {Object.entries(selectedReport).map(([key, value]) => (
                <div key={key} className="border-l-4 border-indigo-600 pl-4">
                  <label className="text-xs uppercase tracking-wider font-semibold text-gray-500">{key}</label>
                  <p className="text-gray-700 font-medium text-sm md:text-base break-words mt-1">{typeof value === 'object' ? JSON.stringify(value, null, 2) : value}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button onClick={() => setSelectedReport(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md font-medium hover:bg-gray-200 transition-colors duration-150">Back</button>
              <button onClick={() => openEdit(reports.findIndex((r) => (r.id || r.issueId || r._id) === (selectedReport.id || selectedReport.issueId || selectedReport._id)))} className="px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 transition-colors duration-150">Edit Report</button>
            </div>
          </div>
        )}

        {record_id && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6 mt-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Observation Report Details</h2>
            {detailLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-gray-500 text-lg">Loading report details...</div>
              </div>
            ) : selectedReport ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {Object.entries(selectedReport).map(([key, value]) => (
                    <div key={key} className="border-l-4 border-indigo-600 pl-4">
                      <label className="text-xs uppercase tracking-wider font-semibold text-gray-500">{key}</label>
                      <p className="text-gray-700 font-medium text-sm md:text-base break-words mt-1">{typeof value === 'object' ? JSON.stringify(value, null, 2) : value}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button type="button" onClick={() => navigate('/observation-reports')} className="px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 transition-colors duration-150">← Back to List</button>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No report detail found for ID: {record_id}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};