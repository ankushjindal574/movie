import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,

      // ─── Register ───────────────────────────────────────────────────────────
      register: async (data) => {
        set({ isLoading: true });
        try {
          const res = await api.post('/auth/register', data);
          set({
            user: res.data.user,
            accessToken: res.data.accessToken,
            isAuthenticated: true,
          });
          toast.success('Account created successfully!');
          return { success: true };
        } catch (error) {
          const message = error.response?.data?.message || 'Registration failed';
          toast.error(message);
          return { success: false, message };
        } finally {
          set({ isLoading: false });
        }
      },

      // ─── Login ──────────────────────────────────────────────────────────────
      login: async (data) => {
        set({ isLoading: true });
        try {
          const res = await api.post('/auth/login', data);
          set({
            user: res.data.user,
            accessToken: res.data.accessToken,
            isAuthenticated: true,
          });
          toast.success(`Welcome back, ${res.data.user.name}!`);
          return { success: true };
        } catch (error) {
          const message = error.response?.data?.message || 'Login failed';
          toast.error(message);
          return { success: false, message };
        } finally {
          set({ isLoading: false });
        }
      },

      // ─── Logout ─────────────────────────────────────────────────────────────
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } catch (_) {
          // Ignore errors on logout
        }
        set({ user: null, accessToken: null, isAuthenticated: false });
        toast.success('Logged out successfully.');
      },

      // ─── Update access token (called by axios interceptor) ──────────────────
      setAccessToken: (token) => set({ accessToken: token }),

      // ─── Update user profile ────────────────────────────────────────────────
      updateUser: (userData) => set({ user: { ...get().user, ...userData } }),
    }),
    {
      name: 'auth-storage',
      // Only persist non-sensitive fields
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
