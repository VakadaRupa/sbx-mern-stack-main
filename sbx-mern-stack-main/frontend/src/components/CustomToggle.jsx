import React from 'react';

const CustomToggle = ({
  label,
  options = [],
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  className = '',
}) => {
  return (
    <div className="mb-3">
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className={`flex gap-2 ${className}`}>
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            disabled={disabled}
            className={`px-3 py-2 text-sm rounded transition-all font-medium ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            style={{
              backgroundColor: value === option.value ? '#4a42d6' : '#f2f3f5',
              color: value === option.value ? '#ffffff' : '#4a42d6',
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default CustomToggle;
