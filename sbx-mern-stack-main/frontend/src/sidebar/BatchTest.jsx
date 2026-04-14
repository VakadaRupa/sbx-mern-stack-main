import React from 'react';
import { FiHardDrive } from 'react-icons/fi';

export const batchTestLinks = [
    { path: '/batch-test', label: 'Batch', icon: FiHardDrive, exact: true },
    { path: '/batch-test/devices', label: 'Devices', icon: FiHardDrive },
    { path: '/electrical-tests', label: 'Electrical Tests', icon: FiHardDrive },
    { path: '/assembly-tests', label: 'Assembly Tests', icon: FiHardDrive },
    { path: '/functional-tests', label: 'Functional Tests', icon: FiHardDrive },
    { path: '/system-tests', label: 'System Tests', icon: FiHardDrive },
    { path: '/observation-reports', label: 'Observation Reports', icon: FiHardDrive },
    { path: '/rework-records', label: 'Rework Records', icon: FiHardDrive },
    { path: '/labeling', label: 'Labeling Records', icon: FiHardDrive },
    { path: '/packing', label: 'Packing Records', icon: FiHardDrive },
    { path: '/qc-approvals', label: 'QC Approvals', icon: FiHardDrive },
    { path: '/quarantine', label: 'Quarantine Records', icon: FiHardDrive },
    { path: '/warehouse', label: 'Warehouse Records', icon: FiHardDrive },    { path: '/releases', label: 'Release Records', icon: FiHardDrive },
];

export const BatchTest = () => {
    return <div>BatchTest</div>;
};
