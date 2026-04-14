import React from 'react';

const CustomDatePicker = ({
  label,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  min,
  max,
  className = '',
}) => {
  return (
    <div className="mb-3">
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        type="date"
        value={value}
        onChange={onChange}
        disabled={disabled}
        min={min}
        max={max}
        className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-1 disabled:bg-gray-50 disabled:cursor-not-allowed transition-colors ${
          error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500 focus:border-purple-500'
        } ${className}`}
        style={{
          borderColor: error ? '#ef4444' : '#d1d5db',
        }}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default CustomDatePicker;
