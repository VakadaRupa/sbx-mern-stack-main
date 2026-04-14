import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const BatchContext = createContext();

export const useBatch = () => {
  const context = useContext(BatchContext);
  if (!context) {
    throw new Error('useBatch must be used within a BatchProvider');
  }
  return context;
};

export const BatchProvider = ({ children }) => {
  const { token } = useAuth();
  const [batchOptions, setBatchOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchBatches = async () => {
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const resp = await api.records.listBatches(token);
      if (Array.isArray(resp)) {
        setBatchOptions(resp.map(batch => ({ value: batch.batchNumber, label: batch.batchNumber })));
      } else if (resp.success && Array.isArray(resp.data)) {
        setBatchOptions(resp.data.map(batch => ({ value: batch.batchNumber, label: batch.batchNumber })));
      } else {
        setError('Failed to fetch batches');
      }
    } catch (err) {
      setError('Fetch batches failed: ' + err.message);
      console.error('Fetch batches failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshBatches = () => {
    fetchBatches();
  };

  useEffect(() => {
    if (token) {
      fetchBatches();
    }
  }, [token]);

  const value = {
    batchOptions,
    loading,
    error,
    refreshBatches,
  };

  return (
    <BatchContext.Provider value={value}>
      {children}
    </BatchContext.Provider>
  );
};