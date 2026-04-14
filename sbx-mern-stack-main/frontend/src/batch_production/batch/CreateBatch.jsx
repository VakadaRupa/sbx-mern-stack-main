import React from 'react';
import { CustomInput, CustomSelect, CustomButton } from '../../components';

const QC_APPROVAL_OPTIONS = [
  { value: 'Passed', label: 'Passed' },
  { value: 'Failed', label: 'Failed' },
  { value: 'Rework', label: 'Rework' },
  { value: 'Hold', label: 'Hold' },
  { value: 'Pending', label: 'Pending' },
];

export const CreateBatch = ({ formData, onChange, onSubmit, onCancel, error }) => {
  const statusOptions = [
    { value: 'Pending', label: 'Pending' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Completed', label: 'Completed' },
    { value: 'Failed', label: 'Failed' },
    { value: 'On Hold', label: 'On Hold' },
  ];

  const fields = [
    { key: 'batchNumber', label: 'Batch Number', placeholder: 'Enter batch number', required: true },
    { key: 'requisitionID', label: 'Requisition ID', placeholder: 'Enter requisition ID' },
     { key: 'status', label: 'Status', type: 'select', placeholder: 'Select status' },
    { key: 'startProductionDate', label: 'Start Production Date', type: 'date', placeholder: 'Select start date' },
    { key: 'endProductionDate', label: 'End Production Date', type: 'date', placeholder: 'Select end date' },
    { key: 'totalUnitsProduced', label: 'Units Produced', type: 'number', placeholder: 'Enter produced units' },
    { key: 'totalUnitsPassed', label: 'Units Passed', type: 'number', placeholder: 'Enter passed units' },
    { key: 'totalFailedUnits', label: 'Failed Units', type: 'number', placeholder: 'Enter failed units' },
   
    { key: 'quantity', label: 'Quantity', type: 'number', placeholder: 'Enter quantity' },
    { key: 'qcApproval', label: 'QC Approval', placeholder: 'Enter QC approval status' },
    { key: 'approvedBy', label: 'Approved By', placeholder: 'Enter approver name' },
    { key: 'approvalDate', label: 'Approval Date', type: 'date', placeholder: 'Select approval date' },
  ];

  return (
    <form onSubmit={onSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h2 className="text-lg font-semibold mb-4">New Batch</h2>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((field) => {
          if (field.key === 'qcApproval') {
            return (
              <CustomSelect
                key={field.key}
                label={field.label}
                options={QC_APPROVAL_OPTIONS}
                value={formData[field.key] || ''}
                onChange={(e) => onChange(field.key, e.target.value)}
                required={field.required}
                placeholder="Select QC approval status"
              />
            );
          }

          if (field.key === 'status') {
            return (
              <CustomSelect
                key={field.key}
                label={field.label}
                options={statusOptions}
                value={formData[field.key] || ''}
                onChange={(e) => onChange(field.key, e.target.value)}
                required={field.required}
                placeholder="Select status"
              />
            );
          }

          return (
            <CustomInput
              key={field.key}
              type={field.type || 'text'}
              label={field.label}
              placeholder={field.placeholder}
              value={formData[field.key] || ''}
              onChange={(e) => onChange(field.key, e.target.value)}
              required={field.required}
            />
          );
        })}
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
          Save Batch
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
