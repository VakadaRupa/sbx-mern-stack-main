import React, { useRef, useEffect, useState } from 'react';

const CustomMultiSelect = ({
  label,
  options = [],
  value = [],
  onChange,
  error,
  required = false,
  disabled = false,
  placeholder = 'Select options',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (optionValue) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  const handleRemove = (optionValue) => {
    onChange(value.filter((v) => v !== optionValue));
  };

  const selectedLabels = options
    .filter((opt) => value.includes(opt.value))
    .map((opt) => opt.label);

  return (
    <div className="mb-3" ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`w-full px-3 py-2 border rounded text-left text-sm flex items-center justify-between focus:outline-none focus:ring-1 focus:border-purple-500 disabled:bg-gray-50 disabled:cursor-not-allowed ${
            error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'
          } ${className}`}
          style={{ color: '#4a42d6', borderColor: error ? '#ef4444' : '#d1d5db' }}
        >
          <span className="text-gray-600 truncate">
            {selectedLabels.length > 0
              ? selectedLabels.join(', ')
              : placeholder}
          </span>
          <svg
            className={`w-4 h-4 flex-shrink-0 ml-2 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute z-10 w-full mt-1 border border-gray-300 rounded bg-white shadow-lg">
            <div className="max-h-48 overflow-y-auto">
              {options.map((option) => (
                <label
                  key={option.value}
                  className="flex items-center px-3 py-2 hover:bg-purple-50 cursor-pointer text-sm"
                >
                  <input
                    type="checkbox"
                    checked={value.includes(option.value)}
                    onChange={() => handleSelect(option.value)}
                    className="w-4 h-4 rounded border border-gray-300 accent-purple-600"
                  />
                  <span className="ml-2.5 text-gray-700">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {selectedLabels.map((label, index) => (
            <div
              key={index}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-white rounded-full text-xs font-medium"
              style={{ backgroundColor: '#4a42d6' }}
            >
              {label}
              <button
                type="button"
                onClick={() =>
                  handleRemove(value[selectedLabels.indexOf(label)])
                }
                className="hover:opacity-80"
                style={{ color: '#ffffff' }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default CustomMultiSelect;
