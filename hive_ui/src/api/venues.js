import apiClient from './client';

export const venuesApi = {
  getVenues: async () => apiClient.get('/venues/'),
  getVenue: async (id) => apiClient.get(`/venues/${id}/`),
  createVenue: async (data) => apiClient.post('/venues/', data),
  updateVenue: async (id, data) => apiClient.patch(`/venues/${id}/`, data),
  getVenueTags: async (venueId) => apiClient.get(`/venues/${venueId}/tags/`),
  checkAvailability: async (venue_id, date, time_slot = 'Full Day') =>
    apiClient.post('/venues/check_availability/', { venue_id, date, time_slot }),
  getTags: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiClient.get(`/venues/tags/${query ? `?${query}` : ''}`);
  },
};

export default venuesApi;
