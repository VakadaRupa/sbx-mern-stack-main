import React, { useState } from 'react';
import {
  CustomInput,
  CustomDatePicker,
  CustomSelect,
  FormSection,
} from '../components';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const BillingForm = () => {
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    invoiceId: '',
    supplierId: '',
    invoiceDate: '',
    dueDate: '',
    totalAmount: '',
    status: 'Pending',
    qcStatus: '',
  });
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    if (!token) {
      setError('You must be logged in to submit billing data.');
      return;
    }

    const response = await api.records.createBilling(token, formData);

    if (response.success) {
      setMessage('Billing record saved successfully.');
      setFormData({
        invoiceId: '',
        supplierId: '',
        invoiceDate: '',
        dueDate: '',
        totalAmount: '',
        status: 'Pending',
        qcStatus: '',
      });
    } else {
      setError(response.error || 'Failed to save billing data.');
    }
  };

  const statusOptions = [
    { value: 'Pending', label: 'Pending' },
    { value: 'Paid', label: 'Paid' },
    { value: 'Overdue', label: 'Overdue' },
    { value: 'Cancelled', label: 'Cancelled' },
  ];

  const qcStatusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'passed', label: 'Passed' },
    { value: 'failed', label: 'Failed' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-4" style={{ fontSize: '1.5rem' }}>Billing</h1>

        {message && (
          <div className="mb-4 rounded border border-green-200 bg-green-50 p-3 text-green-800">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Billing Details */}
          <FormSection title="Billing Details">
            <CustomInput
              label="Invoice ID"
              placeholder="Enter invoice ID"
              value={formData.invoiceId}
              onChange={(e) => handleInputChange('invoiceId', e.target.value)}
              required
            />
            <CustomInput
              label="Supplier ID"
              placeholder="Enter supplier ID"
              value={formData.supplierId}
              onChange={(e) => handleInputChange('supplierId', e.target.value)}
              required
            />
            <CustomDatePicker
              label="Invoice Date"
              value={formData.invoiceDate}
              onChange={(e) => handleInputChange('invoiceDate', e.target.value)}
            />
            <CustomDatePicker
              label="Due Date"
              value={formData.dueDate}
              onChange={(e) => handleInputChange('dueDate', e.target.value)}
            />
            <CustomInput
              label="Total Amount"
              type="number"
              placeholder="Enter total amount"
              value={formData.totalAmount}
              onChange={(e) => handleInputChange('totalAmount', e.target.value)}
            />
            <CustomSelect
              label="Status"
              options={statusOptions}
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
            />
            <CustomSelect
              label="QC Status"
              options={qcStatusOptions}
              value={formData.qcStatus}
              onChange={(e) => handleInputChange('qcStatus', e.target.value)}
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

export default BillingForm;
