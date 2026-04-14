import React, { useState } from 'react';
import {
  CustomInput,
  CustomSelect,
  FormSection,
} from '../components';

const ProductionForm = () => {
  const [formData, setFormData] = useState({
    assemblyId: '',
    status: '',
    createdAt: '',
    batchId: '',
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Production Form Data:', formData);
    alert('Production form submitted! Check console for details.');
  };

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'inprogress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'onhold', label: 'On Hold' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Production Assembly Form</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Assembly Details */}
          <FormSection title="Assembly Details">
            <CustomInput
              label="Assembly ID"
              placeholder="Enter assembly ID"
              value={formData.assemblyId}
              onChange={(e) => handleInputChange('assemblyId', e.target.value)}
              required
            />
            <CustomSelect
              label="Status"
              options={statusOptions}
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              required
            />
            <CustomInput
              label="Created At"
              type="datetime-local"
              value={formData.createdAt}
              onChange={(e) => handleInputChange('createdAt', e.target.value)}
            />
            <CustomInput
              label="Batch ID"
              placeholder="Enter batch ID"
              value={formData.batchId}
              onChange={(e) => handleInputChange('batchId', e.target.value)}
              required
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

export default ProductionForm;
