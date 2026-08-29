import { create } from 'zustand';
import api from '../api/axiosClient';

const storedUser = localStorage.getItem('vb_user');

export const useAuthStore = create((set) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  isAuthenticated: !!localStorage.getItem('vb_access_token'),
  loading: false,

  setUser: (user, token) => {
    if (token) localStorage.setItem('vb_access_token', token);
    if (user) localStorage.setItem('vb_user', JSON.stringify(user));
    set({ user, isAuthenticated: true, loading: false });
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // Ignore
    }
    localStorage.removeItem('vb_access_token');
    localStorage.removeItem('vb_user');
    set({ user: null, isAuthenticated: false });
  },

  fetchCurrentUser: async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.data) {
        localStorage.setItem('vb_user', JSON.stringify(res.data.data));
        set({ user: res.data.data, isAuthenticated: true });
      }
    } catch (e) {
      // Not logged in or expired
    }
  },
}));
