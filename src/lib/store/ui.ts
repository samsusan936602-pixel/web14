'use client';

import { create } from 'zustand';

interface UIState {
  cartOpen: boolean;
  setCart: (v: boolean) => void;
}

export const useUI = create<UIState>((set) => ({
  cartOpen: false,
  setCart: (v) => set({ cartOpen: v }),
}));
