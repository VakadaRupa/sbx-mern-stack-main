import React, { useState } from 'react';
import {
  CustomInput,
  CustomSelect,
  FormSection,
} from '../components';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const DocumentsForm = () => {
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    documentId: '',
    documentName: '',
    process: '',
    acl: '',
    lastUpdated: '',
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
      setError('You must be logged in to submit documents.');
      return;
    }

    const response = await api.records.createDocument(token, formData);

    if (response.success) {
      setMessage('Document saved successfully.');
      setFormData({
        documentId: '',
        documentName: '',
        process: '',
        acl: '',
        lastUpdated: '',
      });
    } else {
      setError(response.error || 'Failed to save document.');
    }
  };

  const processOptions = [
    { value: 'design', label: 'Design' },
    { value: 'development', label: 'Development' },
    { value: 'production', label: 'Production' },
    { value: 'purchase', label: 'Purchase' },
    { value: 'inventory', label: 'Inventory' },
  ];

  const aclOptions = [
    { value: 'public', label: 'Public' },
    { value: 'internal', label: 'Internal' },
    { value: 'confidential', label: 'Confidential' },
    { value: 'restricted', label: 'Restricted' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-4" style={{ fontSize: '1.5rem' }}>Documents</h1>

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
          {/* Document Details */}
          <FormSection title="Document Details">
            <CustomInput
              label="Document ID"
              placeholder="Enter document ID"
              value={formData.documentId}
              onChange={(e) => handleInputChange('documentId', e.target.value)}
              required
            />
            <CustomInput
              label="Document Name"
              placeholder="Enter document name"
              value={formData.documentName}
              onChange={(e) => handleInputChange('documentName', e.target.value)}
              required
            />
            <CustomSelect
              label="Process"
              options={processOptions}
              value={formData.process}
              onChange={(e) => handleInputChange('process', e.target.value)}
            />
            <CustomSelect
              label="ACL (Access Control Level)"
              options={aclOptions}
              value={formData.acl}
              onChange={(e) => handleInputChange('acl', e.target.value)}
            />
            <CustomInput
              label="Last Updated"
              type="datetime-local"
              value={formData.lastUpdated}
              onChange={(e) => handleInputChange('lastUpdated', e.target.value)}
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

export default DocumentsForm;
