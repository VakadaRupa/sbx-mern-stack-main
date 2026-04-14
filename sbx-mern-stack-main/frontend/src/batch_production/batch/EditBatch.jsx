import React from 'react';
import CustomInput from '../../../components/CustomInput';
import CustomSelect from '../../../components/CustomSelect';

const QC_APPROVAL_OPTIONS = [
  { value: 'Passed', label: 'Passed' },
  { value: 'Failed', label: 'Failed' },
  { value: 'Rework', label: 'Rework' },
  { value: 'Hold', label: 'Hold' },
  { value: 'Pending', label: 'Pending' },
];

export const EditBatch = ({ formData, onChange, onSubmit, onCancel, error }) => {
  const fields = [
    { key: 'batchNumber', label: 'Batch Number', required: true, disabled: true },
    { key: 'requisitionID', label: 'Requisition ID' },
    { key: 'productionDate', label: 'Production Date', type: 'date' },
    { key: 'totalUnitsProduced', label: 'Units Produced', type: 'number' },
    { key: 'totalUnitsPassed', label: 'Units Passed', type: 'number' },
    { key: 'totalFailedUnits', label: 'Failed Units', type: 'number' },
    { key: 'qcApproval', label: 'QC Approval' },
    { key: 'approvedBy', label: 'Approved By' },
    { key: 'approvalDate', label: 'Approval Date', type: 'date' },
  ];

  return (
    <form onSubmit={onSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h2 className="text-lg font-semibold mb-4">Edit Batch</h2>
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
                disabled={field.disabled}
                placeholder="Select QC approval status"
              />
            );
          }

          return (
            <CustomInput
              key={field.key}
              type={field.type || 'text'}
              label={field.label}
              value={formData[field.key] || ''}
              onChange={(e) => onChange(field.key, e.target.value)}
              required={field.required}
              disabled={field.disabled}
            />
          );
        })}
      </div>
      <div className="flex gap-2 mt-4">
        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500 transition">
          Save Changes
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition">
          Cancel
        </button>
      </div>
    </form>
  );
};
