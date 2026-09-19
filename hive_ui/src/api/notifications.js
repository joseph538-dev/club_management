import apiClient from './client';

export const notificationsApi = {
  getNotifications: async () => apiClient.get('/notifications/'),
  markRead: async (id) => apiClient.post(`/notifications/${id}/mark_read/`),
  markAllRead: async () => apiClient.post('/notifications/mark_all_read/'),
};

export default notificationsApi;
