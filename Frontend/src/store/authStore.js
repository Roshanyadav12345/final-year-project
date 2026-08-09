import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../api/axios';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        const { user, accessToken, refreshToken } = response.data.data;
        set({ user, accessToken, refreshToken, isAuthenticated: true });
        return response.data;
      },

      googleLogin: async (token) => {
        const response = await api.post('/auth/google', { token });
        const { user, accessToken, refreshToken } = response.data.data;
        set({ user, accessToken, refreshToken, isAuthenticated: true });
        return response.data;
      },

      logout: () => {
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },

      setAuth: (user, accessToken, refreshToken) => {
        set({ user, accessToken, refreshToken, isAuthenticated: true });
      },

      fetchUser: async () => {
        try {
          const response = await api.get('/auth/me');
          if (response.data.success) {
            set((state) => ({ ...state, user: response.data.data }));
            return response.data.data;
          }
        } catch (error) {
          console.error('Failed to fetch user:', error);
          if (error.response?.status === 401) {
            // Optional: Handle token expiration/logout if needed
          }
        }
        return null;
      }
    }),
    {
      name: 'auth-storage',
    }
  )
);
