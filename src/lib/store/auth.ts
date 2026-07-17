'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/lib/api/types';
import { api } from '@/lib/api/client';

interface AuthState {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: async (email, password) => {
        try {
          const user = await api.login(email, password);
          set({ user });
          return true;
        } catch {
          return false;
        }
      },
      register: async (name, email, password) => {
        try {
          const user = await api.register(name, email, password);
          set({ user });
          return true;
        } catch {
          return false;
        }
      },
      logout: () => {
        api.logout();
        set({ user: null });
      },
    }),
    { name: 'driftline-auth' }
  )
);
