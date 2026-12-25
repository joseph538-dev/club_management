import apiClient from './client';

const adminApi = {
  getRequests: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/admin/requests/${query ? `?${query}` : ''}`);
  },
  rollback: (id, stage, reason) => apiClient.post(`/admin/${id}/rollback/`, { stage, reason }),
  cancel: (id, reason) => apiClient.post(`/admin/${id}/cancel/`, { reason }),
  getRoleAssignments: () => apiClient.get('/admin/role-assignments/'),
  assignRole: (data) => apiClient.post('/admin/role-assignments/', data),
  endRoleAssignment: (id, reason) => apiClient.post(`/admin/${id}/end/`, { reason }),
  getRoleDelegations: () => apiClient.get('/admin/role-delegations/'),
  createRoleDelegation: (data) => apiClient.post('/admin/role-delegations/', data),
  revokeRoleDelegation: (id, reason) => apiClient.post(`/admin/${id}/revoke-delegation/`, { reason }),
  getMyDelegations: () => apiClient.get('/admin/my-delegations/'),
  respondDelegation: (id, decision, reason = '') =>
    apiClient.post(`/admin/${id}/respond-delegation/`, { decision, reason }),
  getAcademicYears: () => apiClient.get('/admin/academic-years/'),
  createAcademicYear: (data) => apiClient.post('/admin/academic-years/', data),
  getSettings: () => apiClient.get('/admin/settings/'),
  updateSetting: (key, value, reason) => apiClient.post('/admin/settings/', { key, value, reason }),
  getAuditLog: () => apiClient.get('/admin/audit-log/'),
  updateUserCredentials: (userId, data) => apiClient.post(`/admin/${userId}/update-credentials/`, data),
  getVenueBlocks: (venueId) => apiClient.get(`/venues/${venueId}/blocked-periods/`),
  createVenueBlock: (venueId, data) => apiClient.post(`/venues/${venueId}/blocked-periods/`, data),
};

export default adminApi;
