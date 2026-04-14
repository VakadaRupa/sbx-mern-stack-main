import React, { useState } from 'react';
import {
  CustomInput,
  CustomDatePicker,
  CustomTextarea,
  CustomCheckboxGroup,
  CustomFileUpload,
  FormSection,
} from '../components';

const ResearchForm = () => {
  const [formData, setFormData] = useState({
    researchId: '',
    researchDate: '',
    researchEngineer: '',
    reviewer: '',
    researchTopic: '',
    detailDescription: '',
    researchPhase: [],
    updatedOn: '',
    updatedInformation: '',
    referenceDocument: '',
    attachedDocuments: null,
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Research Form Data:', formData);
    alert('Research form submitted! Check console for details.');
  };

  const researchPhaseOptions = [
    { value: 'exploration', label: 'Exploration' },
    { value: 'feasibility', label: 'Feasibility' },
    { value: 'development', label: 'Development' },
    { value: 'integration', label: 'Integration' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Add Research</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Basic Information */}
          <FormSection title="Research Information">
            <CustomInput
              label="Research ID"
              placeholder="Enter research ID"
              value={formData.researchId}
              onChange={(e) => handleInputChange('researchId', e.target.value)}
              required
            />
            <CustomDatePicker
              label="Research Date"
              value={formData.researchDate}
              onChange={(e) => handleInputChange('researchDate', e.target.value)}
              required
            />
            <CustomInput
              label="Research Engineer"
              placeholder="Enter engineer name"
              value={formData.researchEngineer}
              onChange={(e) => handleInputChange('researchEngineer', e.target.value)}
            />
            <CustomInput
              label="Reviewer"
              placeholder="Enter reviewer name"
              value={formData.reviewer}
              onChange={(e) => handleInputChange('reviewer', e.target.value)}
            />
            <CustomInput
              label="Research Topic"
              placeholder="e.g., Machine Learning"
              value={formData.researchTopic}
              onChange={(e) => handleInputChange('researchTopic', e.target.value)}
              required
            />
            <div className="md:col-span-2 lg:col-span-3">
              <CustomTextarea
                label="Detail Description"
                placeholder="Enter research summary"
                value={formData.detailDescription}
                onChange={(e) =>
                  handleInputChange('detailDescription', e.target.value)
                }
                rows={5}
              />
            </div>
          </FormSection>

          {/* Research Phase */}
          <FormSection title="Research Phase" className="md:col-span-2 lg:col-span-3">
            <div className="md:col-span-2 lg:col-span-3">
              <CustomCheckboxGroup
                label="Select Research Phases"
                options={researchPhaseOptions}
                value={formData.researchPhase}
                onChange={(value) => handleInputChange('researchPhase', value)}
              />
            </div>
          </FormSection>

          {/* Related Documents */}
          <FormSection title="Related Documents">
            <CustomDatePicker
              label="Updated On"
              value={formData.updatedOn}
              onChange={(e) => handleInputChange('updatedOn', e.target.value)}
            />
            <CustomInput
              label="Updated Information"
              placeholder="Enter updated information"
              value={formData.updatedInformation}
              onChange={(e) =>
                handleInputChange('updatedInformation', e.target.value)
              }
            />
            <CustomInput
              label="Reference Document"
              placeholder="Enter reference document"
              value={formData.referenceDocument}
              onChange={(e) =>
                handleInputChange('referenceDocument', e.target.value)
              }
            />
            <div className="md:col-span-2 lg:col-span-3">
              <CustomFileUpload
                label="Attach Document"
                value={formData.attachedDocuments}
                onChange={(file) =>
                  handleInputChange('attachedDocuments', file)
                }
                accept=".pdf,.doc,.docx,.xlsx"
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

export default ResearchForm;
