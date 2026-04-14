import React, { useState } from 'react';
import {
  CustomInput,
  CustomDatePicker,
  FormSection,
} from '../components';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const PlanningForm = () => {
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    projectName: '',
    startDate: '',
    endDate: '',
    grafName: '',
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
      setError('You must be logged in to submit planning data.');
      return;
    }

    const response = await api.records.createPlanning(token, formData);

    if (response.success) {
      setMessage('Planning record saved successfully.');
      setFormData({
        projectName: '',
        startDate: '',
        endDate: '',
        grafName: '',
      });
    } else {
      setError(response.error || 'Failed to save planning data.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-4" style={{ fontSize: '1.5rem' }}>Planning</h1>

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
          {/* Planning Details */}
          <FormSection title="Planning Details">
            <CustomInput
              label="Project Name"
              placeholder="Enter project name"
              value={formData.projectName}
              onChange={(e) => handleInputChange('projectName', e.target.value)}
              required
            />
            <CustomDatePicker
              label="Start Date"
              value={formData.startDate}
              onChange={(e) => handleInputChange('startDate', e.target.value)}
              required
            />
            <CustomDatePicker
              label="End Date"
              value={formData.endDate}
              onChange={(e) => handleInputChange('endDate', e.target.value)}
            />
            <CustomInput
              label="Graf Name"
              placeholder="Enter graph/chart name"
              value={formData.grafName}
              onChange={(e) => handleInputChange('grafName', e.target.value)}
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

export default PlanningForm;
