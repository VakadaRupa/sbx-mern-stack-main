import React, { useState } from 'react';
import {
  CustomInput,
  CustomSelect,
  FormSection,
} from '../components';

const ReportsForm = () => {
  const [formData, setFormData] = useState({
    reportId: '',
    document: '',
    source: '',
    passed: '',
    failed: '',
    totalTests: '',
    executedBy: '',
    date: '',
    status: '',
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Reports Form Data:', formData);
    alert('Reports form submitted! Check console for details.');
  };

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
    { value: 'passed', label: 'Passed' },
    { value: 'failed', label: 'Failed' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Hardware Execution Report</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Report Details */}
          <FormSection title="Report Details">
            <CustomInput
              label="Report ID"
              placeholder="Enter report ID"
              value={formData.reportId}
              onChange={(e) => handleInputChange('reportId', e.target.value)}
              required
            />
            <CustomInput
              label="Document"
              placeholder="Enter document name"
              value={formData.document}
              onChange={(e) => handleInputChange('document', e.target.value)}
            />
            <CustomInput
              label="Source"
              placeholder="Enter source"
              value={formData.source}
              onChange={(e) => handleInputChange('source', e.target.value)}
            />
            <CustomInput
              label="Passed"
              type="number"
              placeholder="Enter number passed"
              value={formData.passed}
              onChange={(e) => handleInputChange('passed', e.target.value)}
            />
            <CustomInput
              label="Failed"
              type="number"
              placeholder="Enter number failed"
              value={formData.failed}
              onChange={(e) => handleInputChange('failed', e.target.value)}
            />
            <CustomInput
              label="Total Tests"
              type="number"
              placeholder="Enter total tests"
              value={formData.totalTests}
              onChange={(e) => handleInputChange('totalTests', e.target.value)}
            />
            <CustomInput
              label="Executed By"
              placeholder="Enter executor name"
              value={formData.executedBy}
              onChange={(e) => handleInputChange('executedBy', e.target.value)}
            />
            <CustomInput
              label="Date"
              type="datetime-local"
              value={formData.date}
              onChange={(e) => handleInputChange('date', e.target.value)}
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

export default ReportsForm;
