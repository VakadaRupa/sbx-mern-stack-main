import React from 'react';
import {
  FiCalendar,
  FiSearch,
  FiEdit3,
  FiCode,
  FiHardDrive,
  FiShoppingCart,
  FiBox,
  FiCheckCircle,
  FiHome,
  FiDollarSign,
  FiUpload,
  FiBarChart2,
  FiFileText,
} from 'react-icons/fi';

export const planningLinks = [
  { path: '/planning', label: 'Planning Home', icon: FiCalendar },
  { path: '/research', label: 'Research', icon: FiSearch },
  { path: '/design', label: 'Design', icon: FiEdit3 },
  { path: '/development', label: 'Development', icon: FiCode },
  { path: '/production', label: 'Production', icon: FiHardDrive },
  { path: '/purchase', label: 'Purchase', icon: FiShoppingCart },
  { path: '/inventory', label: 'Inventory', icon: FiBox },
  { path: '/quality', label: 'Quality Control', icon: FiCheckCircle },
  { path: '/warehouse', label: 'Warehouse', icon: FiHome },
  { path: '/billing', label: 'Billing', icon: FiDollarSign },
  { path: '/import', label: 'Import', icon: FiUpload },
  { path: '/reports', label: 'Reports', icon: FiBarChart2 },
  { path: '/documents', label: 'Documents', icon: FiFileText },
];

export const Planning = () => {
  return <div>Planning</div>;
};
