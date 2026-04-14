import React, { useState } from 'react';
import {
  CustomInput,
  CustomDatePicker,
  CustomMultiSelect,
  CustomSelect,
  CustomTextarea,
  CustomCheckboxGroup,
  CustomFileUpload,
  CustomTable,
  FormSection,
} from '../components';

const DesignForm = () => {
  const [formData, setFormData] = useState({
    designId: '',
    designDate: '',
    designEngineer: [],
    reviewer: '',
    designTopic: '',
    detailDescription: '',
    checkboxes: [],
    relatedDocuments: [{ updatedOn: '', information: '', reference: '' }],
    attachedFile: null,
  });

  const handleInputChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value,
    });
  };

  const handleAddDocument = () => {
    setFormData({
      ...formData,
      relatedDocuments: [
        ...formData.relatedDocuments,
        { updatedOn: '', information: '', reference: '' },
      ],
    });
  };

  const handleDeleteDocument = (index) => {
    setFormData({
      ...formData,
      relatedDocuments: formData.relatedDocuments.filter((_, i) => i !== index),
    });
  };

  const handleDocumentFieldChange = (index, field, value) => {
    const updatedDocuments = [...formData.relatedDocuments];
    updatedDocuments[index][field] = value;
    setFormData({
      ...formData,
      relatedDocuments: updatedDocuments,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Design Form Data:', formData);
    alert('Design form submitted! Check console for details.');
  };

  const designPhaseOptions = [
    { value: 'ideation', label: 'Ideation' },
    { value: 'research', label: 'Research & Analysis' },
    { value: 'concept', label: 'Concept Design' },
    { value: 'poc', label: 'Proof of Concept' },
    { value: 'wireframing', label: 'Wireframing' },
    { value: 'prototyping', label: 'Prototyping' },
    { value: 'beta', label: 'Beta / MVP' },
    { value: 'commercial', label: 'Commercial Design' },
  ];

  const documentColumns = [
    { key: 'updatedOn', label: 'Updated On' },
    { key: 'information', label: 'Updated Information' },
    { key: 'reference', label: 'Reference Document' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[100vw] sm:max-w-[98vw] md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="font-bold text-gray-800 mb-8" style={{ fontSize: '1.5rem' }}>Design Form</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
          {/* Basic Information */}
          <FormSection title="Basic Information">
            <CustomInput
              label="Design ID"
              placeholder="Enter design ID"
              value={formData.designId}
              onChange={(e) => handleInputChange('designId', e.target.value)}
              required
            />
            <CustomDatePicker
              label="Design Date"
              value={formData.designDate}
              onChange={(e) => handleInputChange('designDate', e.target.value)}
              required
            />
            <CustomMultiSelect
              label="Design Engineer"
              options={[
                { value: 'eng1', label: 'Engineer 1' },
                { value: 'eng2', label: 'Engineer 2' },
                { value: 'eng3', label: 'Engineer 3' },
              ]}
              value={formData.designEngineer}
              onChange={(value) => handleInputChange('designEngineer', value)}
            />
            <CustomSelect
              label="Reviewer"
              options={[
                { value: 'reviewer1', label: 'Reviewer 1' },
                { value: 'reviewer2', label: 'Reviewer 2' },
              ]}
              value={formData.reviewer}
              onChange={(e) => handleInputChange('reviewer', e.target.value)}
            />
            <CustomInput
              label="Design Topic"
              placeholder="Enter design topic"
              value={formData.designTopic}
              onChange={(e) => handleInputChange('designTopic', e.target.value)}
              required
            />
            <div className="md:col-span-2 lg:col-span-3">
              <CustomTextarea
                label="Detail Description"
                placeholder="Enter detailed description"
                value={formData.detailDescription}
                onChange={(e) =>
                  handleInputChange('detailDescription', e.target.value)
                }
                rows={5}
              />
            </div>
          </FormSection>

          {/* Design Phase Checkboxes */}
          <FormSection title="Design Phase" className="md:col-span-2 lg:col-span-3">
            <div className="md:col-span-2 lg:col-span-3">
              <CustomCheckboxGroup
                label="Select Design Phases"
                options={designPhaseOptions}
                value={formData.checkboxes}
                onChange={(value) => handleInputChange('checkboxes', value)}
              />
            </div>
          </FormSection>

          {/* Related Documents */}
          <FormSection title="Related Documents">
            <div className="md:col-span-2 lg:col-span-3 w-full">
              <div className="overflow-x-auto mb-3">
                <table className="w-full border-collapse border border-gray-300">
                  <thead className="bg-purple-50">
                    <tr>
                      <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-xs text-gray-700 uppercase tracking-wide" style={{ color: '#4a42d6' }}>
                        Updated On
                      </th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-xs text-gray-700 uppercase tracking-wide" style={{ color: '#4a42d6' }}>
                        Updated Information
                      </th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-xs text-gray-700 uppercase tracking-wide" style={{ color: '#4a42d6' }}>
                        Reference Document
                      </th>
                      <th className="border border-gray-300 px-3 py-2 text-left font-semibold text-xs text-gray-700 uppercase tracking-wide" style={{ color: '#4a42d6' }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.relatedDocuments.map((doc, index) => (
                      <tr key={index} className="hover:bg-purple-50">
                        <td className="border border-gray-300 px-3 py-2">
                          <CustomDatePicker
                            value={doc.updatedOn}
                            onChange={(e) => handleDocumentFieldChange(index, 'updatedOn', e.target.value)}
                          />
                        </td>
                        <td className="border border-gray-300 px-3 py-2">
                          <CustomInput
                            placeholder="Enter information"
                            value={doc.information}
                            onChange={(e) => handleDocumentFieldChange(index, 'information', e.target.value)}
                          />
                        </td>
                        <td className="border border-gray-300 px-3 py-2">
                          <CustomInput
                            placeholder="Enter reference"
                            value={doc.reference}
                            onChange={(e) => handleDocumentFieldChange(index, 'reference', e.target.value)}
                          />
                        </td>
                        <td className="border border-gray-300 px-3 py-2">
                          <button
                            type="button"
                            onClick={() => handleDeleteDocument(index)}
                            className="text-sm font-medium text-red-500 hover:opacity-70 transition-opacity"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                type="button"
                onClick={handleAddDocument}
                className="mt-3 px-4 py-2 text-white rounded text-sm font-medium hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#4a42d6' }}
              >
                + Add Row
              </button>
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <CustomFileUpload
                label="Attach Document"
                value={formData.attachedFile}
                onChange={(file) => handleInputChange('attachedFile', file)}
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

export default DesignForm;
