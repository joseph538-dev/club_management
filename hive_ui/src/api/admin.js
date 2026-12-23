import apiClient from './client';

const adminApi = {
  getRequests: (params = {}) => apiClient.get(`/admin/requests/${new URLSearchParams(params)}`),
  rollback: (id, stage, reason) => apiClient.post(`/admin/${id}/rollback/`, { stage, reason }),
  cancel: (id, reason) => apiClient.post(`/admin/${id}/cancel/`, { reason }),
  getRoleAssignments: () => apiClient.get('/admin/role-assignments/'),
  assignRole: (data) => apiClient.post('/admin/role-assignments/', data),
  endRoleAssignment: (id, reason) => apiClient.post(`/admin/${id}/end/`, { reason }),
  getAcademicYears: () => apiClient.get('/admin/academic-years/'),
  createAcademicYear: (data) => apiClient.post('/admin/academic-years/', data),
  getSettings: () => apiClient.get('/admin/settings/'),
  updateSetting: (key, value, reason) => apiClient.post('/admin/settings/', { key, value, reason }),
  getAuditLog: () => apiClient.get('/admin/audit-log/'),
  getVenueBlocks: (venueId) => apiClient.get(`/venues/${venueId}/blocked-periods/`),
  createVenueBlock: (venueId, data) => apiClient.post(`/venues/${venueId}/blocked-periods/`, data),
};

export default adminApi;
