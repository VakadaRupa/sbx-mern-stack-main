// API Service for Django MongoDB backend
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export const api = {
  // Authentication endpoints
  auth: {
    signup: (userData) =>
      fetch(`${API_BASE_URL}/auth/signup/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      }).then((res) => res.json()),

    register: (userData) =>
      fetch(`${API_BASE_URL}/auth/signup/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      }).then((res) => res.json()),

    login: (credentials) =>
      fetch(`${API_BASE_URL}/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      }).then((res) => res.json()),

    logout: (token) =>
      fetch(`${API_BASE_URL}/auth/logout/`, {
        method: "POST",
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getCurrentUser: (token, userId) =>
      fetch(`${API_BASE_URL}/auth/user/${userId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getUser: (token, userId) =>
      fetch(`${API_BASE_URL}/auth/user/${userId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),
  },

  // Records endpoints
  records: {
    listDocuments: (token) =>
      fetch(`${API_BASE_URL}/documents/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createDocument: (token, documentData) =>
      fetch(`${API_BASE_URL}/documents/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(documentData),
      }).then((res) => res.json()),

    listPlanning: (token) =>
      fetch(`${API_BASE_URL}/planning/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createPlanning: (token, planningData) =>
      fetch(`${API_BASE_URL}/planning/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(planningData),
      }).then((res) => res.json()),

    listBilling: (token) =>
      fetch(`${API_BASE_URL}/billing/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createBilling: (token, billingData) =>
      fetch(`${API_BASE_URL}/billing/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(billingData),
      }).then((res) => res.json()),

    // Batch Production endpoints
    listBatches: (token) =>
      fetch(`${API_BASE_URL}/batch/batches/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createBatch: (token, batchData) =>
      fetch(`${API_BASE_URL}/batch/batches/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(batchData),
      }).then((res) => res.json()),

    updateBatch: (token, batchId, batchData) =>
      fetch(`${API_BASE_URL}/batch/batches/${batchId}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(batchData),
      }).then((res) => res.json()),

    getBatchTable: (token, batchNumber) =>
      fetch(`${API_BASE_URL}/batch/table/?batchNumber=${encodeURIComponent(batchNumber)}`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    // Devices endpoints
    listDevices: (token) =>
      fetch(`${API_BASE_URL}/batch/devices/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getDevice: (token, deviceId) =>
      fetch(`${API_BASE_URL}/batch/devices/${deviceId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    updateDevice: (token, deviceId, deviceData) =>
      fetch(`${API_BASE_URL}/batch/devices/${deviceId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(deviceData),
      }).then((res) => res.json()),

    // Tests endpoints
    listTests: (token, category, deviceId) => {
      let url = `${API_BASE_URL}/batch/tests/`;
      const params = new URLSearchParams();
      if (category) params.append('testCategory', category);
      if (deviceId) params.append('deviceId', deviceId);
      const query = params.toString();
      if (query) url += `?${query}`;
      return fetch(url, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json());
    },

    getTest: (token, testId) =>
      fetch(`${API_BASE_URL}/batch/tests/${testId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createTest: (token, testData) =>
      fetch(`${API_BASE_URL}/batch/tests/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(testData),
      }).then((res) => res.json()),

    updateTest: (token, testId, testData) =>
      fetch(`${API_BASE_URL}/batch/tests/${testId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(testData),
      }).then((res) => res.json()),

    deleteTest: (token, testId) =>
      fetch(`${API_BASE_URL}/batch/tests/${testId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    listObservationReports: (token) =>
      fetch(`${API_BASE_URL}/batch/observation-reports/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getObservationReport: (token, reportId) =>
      fetch(`${API_BASE_URL}/batch/observation-reports/${reportId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createObservationReport: (token, reportData) =>
      fetch(`${API_BASE_URL}/batch/observation-reports/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(reportData),
      }).then((res) => res.json()),

    updateObservationReport: (token, reportId, reportData) =>
      fetch(`${API_BASE_URL}/batch/observation-reports/${reportId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(reportData),
      }).then((res) => res.json()),

    deleteObservationReport: (token, reportId) =>
      fetch(`${API_BASE_URL}/batch/observation-reports/${reportId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    listReworkRecords: (token) =>
      fetch(`${API_BASE_URL}/batch/rework-records/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getReworkRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/rework-records/${recordId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createReworkRecord: (token, recordData) =>
      fetch(`${API_BASE_URL}/batch/rework-records/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    updateReworkRecord: (token, recordId, recordData) =>
      fetch(`${API_BASE_URL}/batch/rework-records/${recordId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    deleteReworkRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/rework-records/${recordId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    listLabelingRecords: (token) =>
      fetch(`${API_BASE_URL}/batch/labeling/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getLabelingRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/labeling/${recordId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createLabelingRecord: (token, recordData) =>
      fetch(`${API_BASE_URL}/batch/labeling/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    updateLabelingRecord: (token, recordId, recordData) =>
      fetch(`${API_BASE_URL}/batch/labeling/${recordId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    deleteLabelingRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/labeling/${recordId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    listPackingRecords: (token) =>
      fetch(`${API_BASE_URL}/batch/packing/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getPackingRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/packing/${recordId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createPackingRecord: (token, recordData) =>
      fetch(`${API_BASE_URL}/batch/packing/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    updatePackingRecord: (token, recordId, recordData) =>
      fetch(`${API_BASE_URL}/batch/packing/${recordId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    deletePackingRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/packing/${recordId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    listQCApprovals: (token) =>
      fetch(`${API_BASE_URL}/batch/qc-approvals/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getQCApproval: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/qc-approvals/${recordId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createQCApproval: (token, recordData) =>
      fetch(`${API_BASE_URL}/batch/qc-approvals/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    updateQCApproval: (token, recordId, recordData) =>
      fetch(`${API_BASE_URL}/batch/qc-approvals/${recordId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    deleteQCApproval: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/qc-approvals/${recordId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    listQuarantineRecords: (token) =>
      fetch(`${API_BASE_URL}/batch/quarantine/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getQuarantineRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/quarantine/${recordId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createDeviceMaterial: (token, materialData) =>
      fetch(`${API_BASE_URL}/batch/device-materials/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(materialData),
      }).then((res) => res.json()),

    listDeviceMaterials: (token, deviceId = null) =>
      fetch(`${API_BASE_URL}/batch/device-materials/${deviceId ? `?deviceId=${deviceId}` : ''}`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    updateDeviceMaterial: (token, recordId, materialData) =>
      fetch(`${API_BASE_URL}/batch/device-materials/${recordId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(materialData),
      }).then((res) => res.json()),

    deleteDeviceMaterial: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/device-materials/${recordId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    listQuarantineRecords: (token) =>
      fetch(`${API_BASE_URL}/batch/quarantine/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getQuarantineRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/quarantine/${recordId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createQuarantineRecord: (token, recordData) =>
      fetch(`${API_BASE_URL}/batch/quarantine/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    updateQuarantineRecord: (token, recordId, recordData) =>
      fetch(`${API_BASE_URL}/batch/quarantine/${recordId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    deleteQuarantineRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/quarantine/${recordId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    listWarehouseRecords: (token) =>
      fetch(`${API_BASE_URL}/batch/warehouse`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getWarehouseRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/warehouse/${recordId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createWarehouseRecord: (token, recordData) =>
      fetch(`${API_BASE_URL}/batch/warehouse/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    updateWarehouseRecord: (token, recordId, recordData) =>
      fetch(`${API_BASE_URL}/batch/warehouse/${recordId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    deleteWarehouseRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/warehouse/${recordId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    listWarehouseSummary: (token, filters = {}) => {
      let url = `${API_BASE_URL}/batch/warehouse/summary/`;
      const params = new URLSearchParams(filters).toString();
      if (params) url += `?${params}`;
      return fetch(url, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json());
    },

    listWarehouseDevices: (token, warehouseId) => {
      let url = `${API_BASE_URL}/batch/warehouse/devices/`;
      if (warehouseId) url += `?warehouseId=${encodeURIComponent(warehouseId)}`;
      return fetch(url, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json());
    },

    listReleaseRecords: (token) =>
      fetch(`${API_BASE_URL}/batch/releases/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    getReleaseRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/releases/${recordId}/`, {
        headers: { Authorization: `Token ${token}` },
      }).then((res) => res.json()),

    createReleaseRecord: (token, recordData) =>
      fetch(`${API_BASE_URL}/batch/releases/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    updateReleaseRecord: (token, recordId, recordData) =>
      fetch(`${API_BASE_URL}/batch/releases/${recordId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(recordData),
      }).then((res) => res.json()),

    deleteReleaseRecord: (token, recordId) =>
      fetch(`${API_BASE_URL}/batch/releases/${recordId}/`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).then((res) => res.json()),

    createDevice: (token, deviceData) =>
      fetch(`${API_BASE_URL}/batch/devices/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(deviceData),
      }).then((res) => res.json()),
  },
};
