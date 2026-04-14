import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  CustomInput,
  CustomDatePicker,
  CustomSelect,
  FormSection,
} from '../components';

const WarehouseForm = () => {
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    orderDate: '',
    orderNo: '',
    companyName: '',
    productName: '',
    quantity: '',
    deliveryDate: '',
    poc: '',
    salesPerson: '',
    status: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const formatStatus = (statusValue) => {
    if (!statusValue) return '';
    const normalized = statusValue.trim().toLowerCase();
    if (normalized === 'pass') return 'Passed';
    if (normalized === 'passed') return 'Passed';
    if (normalized === 'stored') return 'Stored';
    if (normalized === 'dispatched') return 'Dispatched';
    if (normalized === 'blocked') return 'Blocked';
    if (normalized === 'failed') return 'Failed';
    return statusValue.charAt(0).toUpperCase() + statusValue.slice(1).toLowerCase();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.orderNo || !formData.productName || !formData.quantity) {
      setError('Order No, Product Name, and Quantity are required.');
      return;
    }

    if (!token) {
      setError('Unauthorized. Please log in to continue.');
      return;
    }

    const payload = {
      warehouseId: formData.orderNo,
      warehouseType: 'Finished',
      batchNumber: formData.productName,
      seriesCode: '',
      deviceId: '',
      deviceSerial: formData.productName,
      storageLocation: formData.companyName,
      quantity: Number(formData.quantity),
      status: formatStatus(formData.status),
      entryDate: formData.orderDate,
      exitDate: formData.deliveryDate,
      handledBy: formData.salesPerson || formData.poc,
      poc: formData.poc,
    };

    try {
      // If same warehouseId + deviceSerial already exists, perform update instead of failing.
      let existingRecord = null;
      const lookup = await api.records.listWarehouseDevices(token, payload.warehouseId);
      if (lookup.success && Array.isArray(lookup.data)) {
        existingRecord = lookup.data.find(
          (item) => String(item.deviceSerial || '').trim() === String(payload.deviceSerial || '').trim()
        );
      }

      let resp;
      if (existingRecord && (existingRecord.id || existingRecord._id)) {
        const recordId = existingRecord.id || existingRecord._id;
        resp = await api.records.updateWarehouseRecord(token, recordId, payload);
      } else {
        resp = await api.records.createWarehouseRecord(token, payload);
      }

      if (resp.success) {
        setSuccess(existingRecord ? 'Warehouse order updated successfully.' : 'Warehouse order saved successfully.');
        setFormData({
          orderDate: '',
          orderNo: '',
          companyName: '',
          productName: '',
          quantity: '',
          deliveryDate: '',
          poc: '',
          salesPerson: '',
          status: '',
        });
      } else {
        setError(resp.error || 'Failed to save warehouse order.');
      }
    } catch (err) {
      setError('API request failed: ' + err.message);
    }
  };

  const statusOptions = [
    { value: 'Stored', label: 'Stored' },
    { value: 'Dispatched', label: 'Dispatched' },
    { value: 'Blocked', label: 'Blocked' },
    { value: 'Passed', label: 'Passed' },
    { value: 'Pass', label: 'Pass (Auto-corrected to Passed)' },
    { value: 'Failed', label: 'Failed' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Warehouse Order Details</h1>

        {error && <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
        {success && <div className="mb-4 rounded border border-green-200 bg-green-50 p-3 text-green-700">{success}</div>}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Order Details */}
          <FormSection title="Order Details">
            <CustomDatePicker
              label="Order Date"
              value={formData.orderDate}
              onChange={(e) => handleInputChange('orderDate', e.target.value)}
              required
            />
            <CustomInput
              label="Order No"
              placeholder="Enter order number"
              value={formData.orderNo}
              onChange={(e) => handleInputChange('orderNo', e.target.value)}
              required
            />
            <CustomInput
              label="Company Name"
              placeholder="Enter company name"
              value={formData.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
            />
            <CustomInput
              label="Product Name"
              placeholder="Enter product name"
              value={formData.productName}
              onChange={(e) => handleInputChange('productName', e.target.value)}
            />
            <CustomInput
              label="Quantity"
              type="number"
              placeholder="Enter quantity"
              value={formData.quantity}
              onChange={(e) => handleInputChange('quantity', e.target.value)}
            />
            <CustomDatePicker
              label="Delivery Date"
              value={formData.deliveryDate}
              onChange={(e) => handleInputChange('deliveryDate', e.target.value)}
            />
            <CustomInput
              label="POC"
              placeholder="Enter point of contact"
              value={formData.poc}
              onChange={(e) => handleInputChange('poc', e.target.value)}
            />
            <CustomInput
              label="Sales Person"
              placeholder="Enter sales person name"
              value={formData.salesPerson}
              onChange={(e) => handleInputChange('salesPerson', e.target.value)}
            />
            <CustomSelect
              label="Status"
              options={statusOptions}
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
            />
          </FormSection>

          {/* Submit Button */}
          <div className="flex gap-4 mt-8">
            <button
              type="submit"
              className="px-6 py-3 text-white rounded-lg hover:opacity-90 font-semibold transition-colors"
              style={{ backgroundColor: '#4a42d6' }}
            >
              Submit
            </button>
            <button
              type="reset"
              className="px-6 py-3 rounded-lg hover:opacity-90 font-semibold transition-colors"
              style={{ backgroundColor: '#f2f3f5', color: '#4a42d6' }}
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WarehouseForm;
