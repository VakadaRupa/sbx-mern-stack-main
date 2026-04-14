import React, { useRef } from 'react';

const CustomFileUpload = ({
  label,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  accept = '*',
  multiple = false,
  className = '',
}) => {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const files = event.target.files;
    if (onChange) {
      onChange(multiple ? files : files?.[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const getFileName = () => {
    if (!value) return 'Click to Upload';
    if (value instanceof FileList) {
      return Array.from(value).map((f) => f.name).join(', ');
    }
    return value.name || value;
  };

  return (
    <div className="mb-3">
      {label && (
        <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div
        onClick={handleClick}
        className={`relative w-full border-2 border-dashed rounded-lg cursor-pointer transition-all py-8 ${
          error ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-purple-500 bg-white hover:bg-gray-50'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
        />
        <div className="text-center flex flex-col items-center justify-center">
          <svg
            className="w-12 h-12 mb-2"
            style={{ color: '#4a42d6' }}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M2 11a1 1 0 011-1h2.293L9 5.414V3a1 1 0 112 0v2.414l3.707-3.707a1 1 0 111.414 1.414L12.414 7H15a1 1 0 110 2h-2.293l3.293 3.293a1 1 0 01-1.414 1.414L12 10.414V13a1 1 0 11-2 0v-2.414L6.293 13.707a1 1 0 01-1.414-1.414L7.586 9H5a1 1 0 01-1-1z" />
          </svg>
          <p className="text-sm font-medium" style={{ color: '#4a42d6' }}>
            {getFileName()}
          </p>
        </div>
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default CustomFileUpload;
   
