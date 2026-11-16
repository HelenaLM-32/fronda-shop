import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: ({ token, user }) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    {
      name: 'fronda-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
);

export const isAdmin = (user) => user?.role === 'ADMIN';
