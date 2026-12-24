import apiClient from './client';

export const clubsApi = {
  getClubs: async () => apiClient.get('/clubs/'),
  getMyClubs: async () => apiClient.get('/clubs/my/'),
  getClub: async (id) => apiClient.get(`/clubs/${id}/`),
  createClub: async (data) => apiClient.post('/clubs/', data),
  updateClub: async (id, data) => apiClient.patch(`/clubs/${id}/`, data),
  getClubMembers: async (clubId) => apiClient.get(`/clubs/${clubId}/members/`),
  addClubMember: async (clubId, userId, roleInClub = 'Member') =>
    apiClient.post(`/clubs/${clubId}/members/`, { user_id: userId, role_in_club: roleInClub }),
};

export default clubsApi;
