import apiClient from './client';

export const usersApi = {
  getUsers: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/users/${query ? `?${query}` : ''}`);
  },
  getUser: async (id) => apiClient.get(`/users/${id}/`),
  createUser: async (userData) => apiClient.post('/users/', userData),
  updateUser: async (id, data) => apiClient.patch(`/users/${id}/`, data),
  deleteUser: async (id) => apiClient.delete(`/users/${id}/`),
};

export default usersApi;
