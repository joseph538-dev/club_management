import apiClient from './client';

export const eventsApi = {
  // Public Feed
  getCampusFeed: async () => apiClient.get('/events/'),
  getEvent: async (id) => apiClient.get(`/events/${id}/`),
  registerForEvent: async (id) => apiClient.post(`/events/${id}/register/`),
  unregisterFromEvent: async (id) => apiClient.delete(`/events/${id}/register/`),
  getMyRegistrations: async () => apiClient.get('/events/my_registrations/'),

  // Proposals / EventRequests
  getProposals: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/event-requests/${query ? `?${query}` : ''}`);
  },
  getMyProposals: async () => apiClient.get('/event-requests/my/'),
  getProposal: async (id) => apiClient.get(`/event-requests/${id}/`),
  createProposal: async (proposalData) => apiClient.post('/event-requests/', proposalData),
  updateProposal: async (id, proposalData) => apiClient.patch(`/event-requests/${id}/`, proposalData),
  resubmitProposal: async (id) => apiClient.post(`/event-requests/${id}/resubmit/`, {}),
  broadcastProposal: async (id, broadcastData) =>
    apiClient.post(`/event-requests/${id}/broadcast/`, broadcastData),
  sendBroadcastMessage: async (id, message) =>
    apiClient.post(`/event-requests/${id}/messages/`, { message }),
  getApprovalHistory: async (id) => apiClient.get(`/event-requests/${id}/approval_history/`),
};

export default eventsApi;
