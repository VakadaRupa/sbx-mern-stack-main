import React from 'react';

const CustomCheckboxGroup = ({
  label,
  options = [],
  value = [],
  onChange,
  error,
  required = false,
  disabled = false,
  className = '',
}) => {
  const handleChange = (optionValue) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  return (
    <div className="mb-3">
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className={`flex flex-wrap gap-4 w-full ${className}`}>
        {options.map((option) => (
          <div key={option.value} className="flex items-center border border-gray-300 rounded px-3 py-2 hover:border-purple-500 cursor-pointer transition-colors flex-1 min-w-fit">
            <input
              type="checkbox"
              id={`checkbox-${option.value}`}
              checked={value.includes(option.value)}
              onChange={() => handleChange(option.value)}
              disabled={disabled}
              className="w-4 h-4 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 disabled:cursor-not-allowed accent-purple-600 cursor-pointer"
            />
            <label htmlFor={`checkbox-${option.value}`} className="ml-2.5 text-sm text-gray-700 cursor-pointer whitespace-nowrap">
              {option.label}
            </label>
          </div>
        ))}
      </div>
      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
    </div>
  );
};

export default CustomCheckboxGroup;
