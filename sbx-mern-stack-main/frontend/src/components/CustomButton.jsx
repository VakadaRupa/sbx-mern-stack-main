import React from 'react';

const variants = {
  primary: 'text-white bg-[#4f46e5] hover:bg-[#4338ca]',
  secondary: 'text-gray-700 bg-gray-200 hover:bg-gray-300',
  danger: 'text-white bg-red-600 hover:bg-red-500',
};

const CustomButton = ({
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  onClick,
  className = '',
  children,
  style = {},
}) => {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${fullWidth ? 'w-full' : 'w-auto'} ${sizeClasses[size]} rounded font-semibold transition ${variants[variant] || variants.primary} ${className}`}
      style={{ ...style }}
    >
      {children}
    </button>
  );
};

export default CustomButton;
