import React from 'react';

const CustomSelect = ({
  label,
  options = [],
  value,
  onChange,
  placeholder,
  error,
  required = false,
  disabled = false,
  className = '',
}) => {
  const resolvedPlaceholder =
    placeholder ?? (typeof label === 'string' && label.trim().length > 0 ? `Select ${label}` : 'Select an option');

  return (
    <div className="mb-3">
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-1.5 tracking-wide">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-1 disabled:bg-gray-50 disabled:cursor-not-allowed transition-colors ${
          error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500 focus:border-purple-500'
        } ${className}`}
        style={{ borderColor: error ? '#ef4444' : '#d1d5db' }}
      >
        <option value="">{resolvedPlaceholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default CustomSelect;
