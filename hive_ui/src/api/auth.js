import apiClient from './client';

export const authApi = {
  login: async (identifier, password, portal) => {
    const data = await apiClient.post('/auth/login/', {
      identifier,
      password,
      portal,
    });
    if (data.access) {
      localStorage.setItem('hive_access_token', data.access);
      localStorage.setItem('hive_refresh_token', data.refresh);
      localStorage.setItem('hive_user', JSON.stringify(data.user));
    }
    return data;
  },

  register: async (userData) => {
    const data = await apiClient.post('/auth/register/', userData);
    if (data.access) {
      localStorage.setItem('hive_access_token', data.access);
      localStorage.setItem('hive_refresh_token', data.refresh);
      localStorage.setItem('hive_user', JSON.stringify(data.user));
    }
    return data;
  },

  getMe: async () => {
    return apiClient.get('/auth/me/');
  },

  changePassword: async (oldPassword, newPassword, confirmPassword) => {
    return apiClient.post('/auth/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
  },

  logout: async () => {
    try {
      const refresh = localStorage.getItem('hive_refresh_token');
      if (refresh) {
        await apiClient.post('/auth/logout/', { refresh });
      }
    } catch (e) {
      // Ignore logout errors
    } finally {
      localStorage.removeItem('hive_access_token');
      localStorage.removeItem('hive_refresh_token');
      localStorage.removeItem('hive_user');
    }
  },

  getStoredUser: () => {
    const userStr = localStorage.getItem('hive_user');
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('hive_access_token');
  },
};

export default authApi;
