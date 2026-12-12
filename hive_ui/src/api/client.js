/**
 * Unified API Client for Hive Frontend
 * Automatically attaches JWT Bearer token, handles 401 token refresh,
 * and standardizes error responses.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let isRefreshing = false;
let refreshSubscribers = [];

function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb);
}

function onRefreshed(token) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

export async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  const token = localStorage.getItem('hive_access_token');
  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch (netErr) {
    throw new ApiError('Unable to connect to Hive server. Please check your network or backend connection.', 0, null);
  }

  // Handle Token Refresh on 401
  if (response.status === 401 && !options._retry && localStorage.getItem('hive_refresh_token')) {
    if (isRefreshing) {
      return new Promise((resolve) => {
        subscribeTokenRefresh((newToken) => {
          config.headers['Authorization'] = `Bearer ${newToken}`;
          resolve(request(endpoint, config));
        });
      });
    }

    options._retry = true;
    isRefreshing = true;

    try {
      const refresh = localStorage.getItem('hive_refresh_token');
      const refreshRes = await fetch(`${BASE_URL}/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });

      if (refreshRes.ok) {
        const data = await refreshRes.json();
        localStorage.setItem('hive_access_token', data.access);
        onRefreshed(data.access);
        isRefreshing = false;
        config.headers['Authorization'] = `Bearer ${data.access}`;
        return request(endpoint, config);
      } else {
        // Refresh failed -> clear session
        localStorage.removeItem('hive_access_token');
        localStorage.removeItem('hive_refresh_token');
        localStorage.removeItem('hive_user');
        isRefreshing = false;
        window.dispatchEvent(new CustomEvent('hive:auth:expired'));
      }
    } catch (e) {
      isRefreshing = false;
    }
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type');
  const data = contentType && contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    let errorMsg = "Something went wrong. Please try again.";
    if (response.status >= 500) {
      errorMsg =
        response.status === 502 || response.status === 503 || response.status === 504
          ? "Unable to reach the server right now. Please try again in a moment."
          : "Something went wrong. Please try again.";
    } else if (typeof data === "object" && data !== null) {
      if (data.error || data.detail || data.message) {
        errorMsg = data.error || data.detail || data.message;
      } else {
        const fieldMessages = Object.values(data)
          .flat()
          .filter((item) => typeof item === "string" && item.trim());
        if (fieldMessages.length > 0) {
          errorMsg = fieldMessages.join(" ");
        }
      }
    } else if (response.status === 401) {
      errorMsg = "Invalid credentials or session expired. Please try again.";
    } else if (response.status === 403) {
      errorMsg = "You don't have permission to perform this action.";
    } else if (response.status === 404) {
      errorMsg = "The requested item could not be found.";
    }
    throw new ApiError(errorMsg, response.status, data);
  }

  return data;
}

export const apiClient = {
  get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'PUT', body: JSON.stringify(body) }),
  patch: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint, options = {}) => request(endpoint, { ...options, method: 'DELETE' }),
};

export default apiClient;
