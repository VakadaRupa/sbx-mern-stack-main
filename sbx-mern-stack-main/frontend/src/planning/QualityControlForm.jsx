import React, { useState } from 'react';
import {
  CustomInput,
  CustomSelect,
  FormSection,
} from '../components';

const QualityControlForm = () => {
  const [formData, setFormData] = useState({
    bucketId: '',
    bucketName: '',
    bucketDescription: '',
    category: '',
    tests: '',
    status: '',
    createdBy: '',
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Quality Control Form Data:', formData);
    alert('Quality Control form submitted! Check console for details.');
  };

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'inprogress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'passed', label: 'Passed' },
    { value: 'failed', label: 'Failed' },
  ];

  const categoryOptions = [
    { value: 'visual', label: 'Visual Inspection' },
    { value: 'functional', label: 'Functional Testing' },
    { value: 'performance', label: 'Performance Testing' },
    { value: 'safety', label: 'Safety Testing' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Quality Control</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* QC Details */}
          <FormSection title="Quality Control Details">
            <CustomInput
              label="Bucket ID"
              placeholder="Enter bucket ID"
              value={formData.bucketId}
              onChange={(e) => handleInputChange('bucketId', e.target.value)}
              required
            />
            <CustomInput
              label="Bucket Name"
              placeholder="Enter bucket name"
              value={formData.bucketName}
              onChange={(e) => handleInputChange('bucketName', e.target.value)}
              required
            />
            <CustomSelect
              label="Category"
              options={categoryOptions}
              value={formData.category}
              onChange={(e) => handleInputChange('category', e.target.value)}
              required
            />
            <CustomInput
              label="Tests"
              placeholder="Enter test details"
              value={formData.tests}
              onChange={(e) => handleInputChange('tests', e.target.value)}
            />
            <CustomSelect
              label="Status"
              options={statusOptions}
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
            />
            <CustomInput
              label="Created By"
              placeholder="Enter creator name"
              value={formData.createdBy}
              onChange={(e) => handleInputChange('createdBy', e.target.value)}
            />
            <div className="md:col-span-2 lg:col-span-3">
              <CustomInput
                label="Bucket Description"
                placeholder="Enter bucket description"
                value={formData.bucketDescription}
                onChange={(e) =>
                  handleInputChange('bucketDescription', e.target.value)
                }
              />
            </div>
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

export default QualityControlForm;
