import React from 'react';

const CustomRadioGroup = ({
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
      <div className={`space-y-2 ${className}`}>
        {options.map((option) => (
          <div key={option.value} className="flex items-center">
            <input
              type="radio"
              id={`radio-${option.value}`}
              name={label}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              disabled={disabled}
              className="w-4 h-4 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-purple-500 disabled:cursor-not-allowed accent-purple-600"
            />
            <label htmlFor={`radio-${option.value}`} className="ml-2.5 text-sm text-gray-700">
              {option.label}
            </label>
          </div>
        ))}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default CustomRadioGroup;
