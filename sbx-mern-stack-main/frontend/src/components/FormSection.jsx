import React from 'react';

const FormSection = ({ title, children, className = '' }) => {
  return (
    <div className={`mb-4 border border-black-600 rounded p-5 ${className}`}>
      {title && (
        <h2 className="font-bold mb-2 pb-2 border-b-2" style={{ fontSize: '1rem', color: '#374151d8', borderColor: '#fefdff00' }}>
          {title}
        </h2>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {children}
      </div>
    </div>
  );
};

export default FormSection;
