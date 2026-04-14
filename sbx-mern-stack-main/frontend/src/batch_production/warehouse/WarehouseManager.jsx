import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBatch } from '../../context/BatchContext';
import { api } from '../../services/api';
import { Table } from '../batch/Table';
import { CustomButton, CustomInput, CustomSelect } from '../../components';

const WAREHOUSE_COLUMNS = [
  { key: 'warehouseId', label: 'Warehouse ID' },
  { key: 'warehouseName', label: 'Warehouse Name' },
  { key: 'warehouseType', label: 'Warehouse Type' },
  { key: 'storageLocation', label: 'Storage Location' },
  { key: 'handledBy', label: 'Handled By' },
  { key: 'status', label: 'Status' },
];

const STATUS_OPTIONS = [
  { value: 'Stored', label: 'Stored' },
  { value: 'Dispatched', label: 'Dispatched' },
  { value: 'Blocked', label: 'Blocked' },
  { value: 'Passed', label: 'Passed' },
  { value: 'Failed', label: 'Failed' },
  { value: 'Pass', label: 'Pass (Auto-corrected)' },
];

const WAREHOUSE_TYPE_OPTIONS = [
  { value: 'Finished', label: 'Finished' },
  { value: 'Quarantine', label: 'Quarantine' },
  { value: 'Raw Material', label: 'Raw Material' },
];

const isPassedStatus = (status) => {
  if (!status) return false;
  const s = String(status).trim().toLowerCase();
  return s === 'pass' || s === 'passed' || s === 'stored' || s === 'dispatched';
};

const DEFAULT_FORM = {
  warehouseId: '',
  warehouseType: '',
  seriesCode: '',
  deviceId: '',
  deviceSerial: '',
  batchNumber: '',
  isOld: false,
  storageLocation: '',
  quantity: '',
  entryDate: '',
  status: '',
};

export const WarehouseManager = () => {
  const { token } = useAuth();
  const { batchOptions } = useBatch();
  const { record_id } = useParams();
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(null);
  const [warehouseItems, setWarehouseItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  // When adding stock from a selected warehouse, we lock the Warehouse ID
  // so users cannot accidentally create data for the wrong warehouse.
  const [lockedWarehouseId, setLockedWarehouseId] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);

  const fetchSummary = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    if (!token) {
      setError('Unauthorized: missing token.');
      setLoading(false);
      return;
    }

    try {
      const resp = await api.records.listWarehouseSummary(token);
      if (resp.success) {
        const warehouseInfo = resp?.data;
        setRecords(Array.isArray(warehouseInfo) ? warehouseInfo : []);
      } else setError(resp.error || 'Failed fetching warehouse summary');
    } catch (err) {
      setError('Fetch failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchWarehouseDevices = async (warehouseId) => {
    if (!token) return;
    setDetailLoading(true);
    setError('');

    try {
      const resp = await api.records.listWarehouseDevices(token, warehouseId);
      if (resp.success && Array.isArray(resp.data)) {
        setWarehouseItems(resp.data);
      } else {
        setWarehouseItems([]);
        if (!resp.success) setError(resp.error || 'Failed fetching warehouse devices');
      }
    } catch (err) {
      setError('Fetch failed: ' + err.message);
      setWarehouseItems([]);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => { fetchSummary(); }, [token]);

  const fetchDetail = async (id) => {
    setDetailLoading(true);
    setError('');

    if (!token) {
      setError('Unauthorized: missing token.');
      setDetailLoading(false);
      return;
    }

    try {
      // `record_id` route is treated as a warehouseId for the "Warehouse Info" details view.
      const resp = await api.records.listWarehouseSummary(token, { warehouseId: id });
      if (resp.success) {
        const list = Array.isArray(resp.data) ? resp.data : [];
        setSelected(list[0] || null);
      } else setError(resp.error || 'Failed fetching detail');
    } catch (err) {
      setError('Detail fetch failed: ' + err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    if (record_id) fetchDetail(record_id);
    else { setSelected(null); setDetailLoading(false); }
  }, [token, record_id]);

  const normalizeStatus = (value) => {
    if (!value) return '';
    const cleaned = String(value).trim();
    if (cleaned.toLowerCase() === 'pass') return 'Passed';
    return cleaned;
  };

  const handleInput = (key, value) => {
    let nextValue = value;

    if (key === 'status') {
      nextValue = normalizeStatus(value);
    }

    // Auto-derive seriesCode from deviceSerial, e.g. "ABC-001" -> "ABC"
    if (key === 'deviceSerial') {
      const cleaned = String(value || '').trim();
      const derivedSeries = cleaned.includes('-') ? cleaned.split('-', 1)[0] : cleaned;
      setFormData((prev) => ({
        ...prev,
        deviceSerial: cleaned,
        seriesCode: derivedSeries || prev.seriesCode,
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [key]: nextValue }));
  };

  const openCreate = () => {
    setShowForm(true);
    setIsEditing(false);
    setEditingId(null);
    setSelected(null);
    setLockedWarehouseId(null);
    setFormData(DEFAULT_FORM);
    setError('');
    setSuccess('');
  };

  const openCreateForWarehouse = (warehouseId, warehouseType) => {
    setShowForm(true);
    setIsEditing(false);
    setEditingId(null);
    setSelected(null);
    setLockedWarehouseId(warehouseId || null);
    setFormData({
      ...DEFAULT_FORM,
      warehouseId: warehouseId || '',
      warehouseType: warehouseType || '',
      isOld: false,
    });
    setError('');
    setSuccess('');
  };

  const openEdit = (rowIndex) => {
    const row = records[rowIndex];
    if (!row) return;

    if (row.batchId) {
      // Summary row; just show details instead of editing in form
      setSelected(row);
      setShowForm(false);
      setIsEditing(false);
      setEditingId(null);
      setError('');
      setSuccess('');
      return;
    }

    setSelected(null);
    setShowForm(true);
    setIsEditing(true);
    setEditingId(row.id || row._id || row.warehouseId);
    setLockedWarehouseId(null);
    setFormData({
      warehouseId: row.warehouseId || '',
      warehouseType: row.warehouseType || '',
      deviceId: row.deviceId || '',
      deviceSerial: row.deviceSerial || '',
      seriesCode: row.seriesCode || '',
      batchNumber: row.batchNumber || '',
      isOld: row.isOld ?? false,
      storageLocation: row.storageLocation || row.location || '',
      quantity: row.quantity || '',
      entryDate: row.entryDate || '',
      status: normalizeStatus(row.status || ''),
    });
    setError('');
    setSuccess('');
  };

  const openView = async (rowIndex) => {
    const row = records[rowIndex];
    if (!row) return;
    setShowForm(false);
    setIsEditing(false);
    setEditingId(null);
    setSelected(row);
    setError('');
    setSuccess('');

    if (row.warehouseId) {
      await fetchWarehouseDevices(row.warehouseId);
    } else {
      setWarehouseItems([]);
    }
  };

  const cancel = () => {
    setShowForm(false);
    setSelected(null);
    setIsEditing(false);
    setEditingId(null);
    setLockedWarehouseId(null);
    setFormData(DEFAULT_FORM);
    setError('');
    setSuccess('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.warehouseId || !formData.batchNumber) {
      setError('Warehouse ID and Batch Number are required.');
      return;
    }

    try {
      const requiresStockPayload = !!lockedWarehouseId && !isEditing; // Add Stock mode

      if (requiresStockPayload) {
        if (!formData.deviceId || !formData.deviceSerial || !formData.seriesCode) {
          setError('Device ID, Device Serial, and Series Code are required for Add Stock.');
          return;
        }
        if (!formData.status) {
          setError('Status is required for Add Stock.');
          return;
        }
      }

      const payload = requiresStockPayload
        ? {
            warehouseId: formData.warehouseId,
            warehouseType: formData.warehouseType || '',
            batchNumber: formData.batchNumber,
            seriesCode: formData.seriesCode,
            deviceId: formData.deviceId,
            deviceSerial: formData.deviceSerial,
            status: normalizeStatus(formData.status),
            isOld: !!formData.isOld,
          }
        : {
            ...formData,
            status: normalizeStatus(formData.status),
          };

      // Avoid sending blank numeric values that fail serializer parsing.
      if (!payload.quantity && payload.quantity !== 0) delete payload.quantity;

      let resp;
      if (isEditing && editingId) resp = await api.records.updateWarehouseRecord(token, editingId, payload);
      else resp = await api.records.createWarehouseRecord(token, payload);

      if (resp.success) {
        setSuccess(isEditing ? 'Warehouse record updated.' : 'Warehouse record created.');
        cancel();
        fetchSummary();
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
    const id = row.id || row._id || row.warehouseId;
    if (!window.confirm('Delete warehouse record?')) return;

    try {
      const resp = await api.records.deleteWarehouseRecord(token, id);
      if (resp.success) {
        setSuccess('Warehouse record deleted.');
        fetchSummary();
      } else {
        setError(resp.error || 'Delete failed');
      }
    } catch (err) {
      setError('Delete failed: ' + err.message);
    }
  };

  const showStockFields = !!lockedWarehouseId || isEditing;
  const showStorageFields = !lockedWarehouseId;
  const totalDevices = warehouseItems.length;
  const passedCount = warehouseItems.filter((i) => isPassedStatus(i.status)).length;
  const failedCount = totalDevices - passedCount;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="w-full max-w-full px-2 sm:px-4 lg:px-6 mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
          <h1 className="text-xl sm:text-2xl font-bold">Warehouse Summary</h1>
          <div className='flex flex-col sm:flex-row gap-2 w-full sm:w-auto'>
            <CustomButton type="button" onClick={fetchSummary} variant="secondary" className="w-full sm:w-auto">Refresh</CustomButton>
            {selected && selected.warehouseId ? (
              <CustomButton
                type="button"
                onClick={() => openCreateForWarehouse(selected.warehouseId, selected.warehouseType)}
                variant="success"
                className="w-full sm:w-auto"
              >
                + Add Stock
              </CustomButton>
            ) : (
              <CustomButton type="button" onClick={openCreate} variant="primary" className="w-full sm:w-auto">+ Create Warehouse Record</CustomButton>
            )}
          </div>
        </div>

        {error && <div className="mb-3 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
        {success && <div className="mb-3 rounded border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>}

        {showForm && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-6">
            <h2 className="text-lg font-semibold mb-4">{isEditing ? 'Edit Warehouse Record' : 'New Warehouse Record'}</h2>
            <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CustomInput
                label="Warehouse ID"
                value={formData.warehouseId}
                onChange={(e) => handleInput('warehouseId', e.target.value)}
                required={!lockedWarehouseId}
                disabled={!!lockedWarehouseId}
              />
              <CustomSelect
                label="Batch Number"
                options={batchOptions}
                value={formData.batchNumber}
                onChange={(e) => handleInput('batchNumber', e.target.value)}
                required
              />

              {showStockFields && (
                <>
                  <CustomSelect
                    label="Warehouse Type"
                    options={WAREHOUSE_TYPE_OPTIONS}
                    value={formData.warehouseType}
                    onChange={(e) => handleInput('warehouseType', e.target.value)}
                    disabled={!!lockedWarehouseId}
                    required={!!lockedWarehouseId && !isEditing}
                  />
                  <CustomInput
                    label="Series Code"
                    value={formData.seriesCode}
                    onChange={(e) => handleInput('seriesCode', e.target.value)}
                    required={!!lockedWarehouseId && !isEditing}
                  />
                  <CustomInput
                    label="Device ID"
                    value={formData.deviceId}
                    onChange={(e) => handleInput('deviceId', e.target.value)}
                    required={!!lockedWarehouseId && !isEditing}
                  />
                  <CustomInput
                    label="Device Serial"
                    value={formData.deviceSerial}
                    onChange={(e) => handleInput('deviceSerial', e.target.value)}
                    required={!!lockedWarehouseId && !isEditing}
                  />
                  <CustomSelect
                    label="Status"
                    options={STATUS_OPTIONS}
                    value={formData.status}
                    onChange={(e) => handleInput('status', e.target.value)}
                    required={!!lockedWarehouseId && !isEditing}
                  />

                  <div className="md:col-span-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!formData.isOld}
                      onChange={(e) => handleInput('isOld', e.target.checked)}
                      className="h-4 w-4"
                      id="isOldCheckbox"
                    />
                    <label htmlFor="isOldCheckbox" className="text-sm font-semibold text-gray-700">
                      Mark as Old Stock (`isOld`)
                    </label>
                  </div>
                </>
              )}

              {showStorageFields && (
                <>
                  <CustomInput
                    label="Location"
                    value={formData.storageLocation}
                    onChange={(e) => handleInput('storageLocation', e.target.value)}
                  />
                  <CustomInput
                    label="Quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => handleInput('quantity', e.target.value)}
                  />
                  <CustomInput
                    label="Entry Date"
                    type="date"
                    value={formData.entryDate}
                    onChange={(e) => handleInput('entryDate', e.target.value)}
                  />

                  {!showStockFields && (
                    <CustomSelect
                      label="Status"
                      options={STATUS_OPTIONS}
                      value={formData.status}
                      onChange={(e) => handleInput('status', e.target.value)}
                    />
                  )}
                </>
              )}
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
              <p>Loading warehouse records...</p>
            ) : records.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p className="mb-4">No warehouse records found</p>
                <CustomButton type="button" onClick={openCreate} variant="primary">Create First Record</CustomButton>
              </div>
            ) : (
              <Table
              columns={WAREHOUSE_COLUMNS}
              data={records}
              onViewRow={openView}
            />
            )}
          </div>
        )}

        {selected && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6 mt-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Warehouse Details</h2>
              <div className="flex gap-2 items-center">
                {/* {selected && selected.warehouseId && (
                  <button
                    type="button"
                    onClick={() => openCreateForWarehouse(selected.warehouseId, selected.warehouseType)}
                    className="px-3 py-1.5 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 transition-colors duration-150"
                  >
                    + Add Stock
                  </button>
                )} */}
                <button 
                  onClick={() => { setSelected(null); setWarehouseItems([]); }}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-light"
                >
                  ✕
                </button>
              </div>
            </div>

            {selected.warehouseId ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 p-4 rounded border border-gray-200">
                    <p className="text-sm text-gray-500">Warehouse ID</p>
                    <p className="text-lg font-semibold">{selected.warehouseId}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded border border-gray-200">
                    <p className="text-sm text-gray-500">Warehouse Name</p>
                    <p className="text-lg font-semibold">{selected.warehouseName || '-'}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded border border-gray-200">
                    <p className="text-sm text-gray-500">Warehouse Type</p>
                    <p className="text-lg font-semibold">{selected.warehouseType || '-'}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded border border-gray-200">
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="text-lg font-semibold">{selected.status || '-'}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded border border-gray-200">
                    <p className="text-sm text-gray-500">Storage Location</p>
                    <p className="text-lg font-semibold">{selected.storageLocation || '-'}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded border border-gray-200">
                    <p className="text-sm text-gray-500">Handled By</p>
                    <p className="text-lg font-semibold">{selected.handledBy || '-'}</p>
                  </div>
                </div>

                {selected.location && (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Location</p>
                    <p className="text-gray-700">
                      {[selected.location.address, selected.location.city, selected.location.state, selected.location.country].filter(Boolean).join(', ') || '-'}
                    </p>
                  </div>
                )}

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
                  <h3 className="text-lg font-semibold mb-3">Warehouse Devices</h3>
                  {detailLoading ? (
                    <p>Loading warehouse devices...</p>
                  ) : warehouseItems.length === 0 ? (
                    <p className="text-gray-500">No device records found for this warehouse.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-sm border-collapse">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="px-3 py-2 text-left">Device ID</th>
                            <th className="px-3 py-2 text-left">Serial</th>
                            <th className="px-3 py-2 text-left">Batch</th>
                            <th className="px-3 py-2 text-left">Series</th>
                            <th className="px-3 py-2 text-left">Status</th>
                            <th className="px-3 py-2 text-left">Qty</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {warehouseItems.map((item, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-3 py-2">{item.deviceId || '-'}</td>
                              <td className="px-3 py-2">{item.deviceSerial || '-'}</td>
                              <td className="px-3 py-2">{item.batchNumber || '-'}</td>
                              <td className="px-3 py-2">{item.seriesCode || '-'}</td>
                              <td className="px-3 py-2">{item.status || '-'}</td>
                              <td className="px-3 py-2">{item.quantity ?? (item.qty || '-')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {Object.entries(selected).map(([key, value]) => (
                  <div key={key} className="border-l-4 border-indigo-600 pl-4">
                    <label className="text-xs uppercase tracking-wider font-semibold text-gray-500">{key}</label>
                    <p className="text-gray-700 font-medium text-sm md:text-base break-words mt-1">{typeof value === 'object' ? JSON.stringify(value, null, 2) : value}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <button onClick={() => setSelected(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md font-medium hover:bg-gray-200 transition-colors duration-150">Back</button>
              {selected && selected.warehouseId && (
                <button onClick={() => setSelected(null)} className="px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 transition-colors duration-150">Close</button>
              )}
            </div>
          </div>
        )}

        {record_id && (
          <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6 mt-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Warehouse Record Details</h2>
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
                  <button type="button" onClick={() => navigate('/warehouse')} className="px-4 py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-700 transition-colors duration-150">← Back to List</button>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No warehouse record found for ID: {record_id}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};