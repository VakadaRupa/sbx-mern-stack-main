import React from 'react';

const CustomCheckbox = ({
  label,
  checked,
  onChange,
  error,
  disabled = false,
  className = '',
}) => {
  return (
    <div className="mb-2">
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className={`w-4 h-4 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 disabled:cursor-not-allowed accent-purple-600 cursor-pointer ${className}`}
        />
        {label && (
          <label className="ml-2.5 text-sm text-gray-700 cursor-pointer">
            {label}
          </label>
        )}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default CustomCheckbox;
