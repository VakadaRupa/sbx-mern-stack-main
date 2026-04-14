import React from 'react';
import { CustomInput, CustomButton, CustomSelect } from '../../components';

const fields = [
  { key: 'deviceId', label: 'Device ID', placeholder: 'Enter device ID', required: true },
  { key: 'serialNumber', label: 'Serial Number', placeholder: 'Enter serial number', required: true },
  { key: 'workflowStatus', label: 'Workflow Status', placeholder: 'Enter workflow status (optional)' },
  { key: 'deviceMaterial', label: 'Device Material', placeholder: 'Enter device material (optional)' },
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'approveBy', label: 'Approved By', placeholder: 'Enter approver (optional)' },
  { key: 'remarks', label: 'Remarks', placeholder: 'Enter remarks (optional)' },
];

export const CreateDevice = ({
  formData,
  onChange,
  onSubmit,
  onCancel,
  error,
  title = 'New Device',
  submitLabel = 'Save Device',
  batchOptions = [],
}) => {
  return (
    <form onSubmit={onSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CustomSelect
          label="Batch Number"
          options={batchOptions}
          value={formData.batchNumber || ''}
          onChange={(e) => onChange('batchNumber', e.target.value)}
          required
        />
        {fields.map((field) => (
          <CustomInput
            key={field.key}
            type={field.type || 'text'}
            label={field.label}
            placeholder={field.placeholder}
            value={formData[field.key] || ''}
            onChange={(e) => onChange(field.key, e.target.value)}
            required={field.required}
          />
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mt-4 justify-end">
        <CustomButton
          type="submit"
          fullWidth={false}
          size="md"
          variant="primary"
          className="w-full sm:w-auto"
          style={{ backgroundColor: '#4f46e5' }}
        >
          {submitLabel}
        </CustomButton>
        <CustomButton
          type="button"
          onClick={onCancel}
          fullWidth={false}
          size="md"
          variant="secondary"
          className="w-full sm:w-auto"
        >
          Cancel
        </CustomButton>
      </div>
    </form>
  );
};
