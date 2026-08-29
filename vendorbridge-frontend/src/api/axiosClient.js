import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://kalpmentor.onrender.com/api/v1' : '/api/v1');

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach access token if stored in memory
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vb_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auto refresh token rotation on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh-token')
    ) {
      originalRequest._retry = true;
      try {
        const refreshEndpoint = `${BASE_URL}/auth/refresh-token`;
        const res = await axios.post(refreshEndpoint, {}, { withCredentials: true });
        if (res.data?.data?.accessToken) {
          localStorage.setItem('vb_access_token', res.data.data.accessToken);
          originalRequest.headers.Authorization = `Bearer ${res.data.data.accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshErr) {
        localStorage.removeItem('vb_access_token');
        localStorage.removeItem('vb_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
