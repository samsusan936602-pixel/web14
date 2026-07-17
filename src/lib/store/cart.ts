'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '@/lib/api/types';

interface CartState {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (id: string, variant?: string) => void;
  setQty: (id: string, qty: number, variant?: string) => void;
  clear: () => void;
}

const key = (id: string, variant?: string) => `${id}::${variant ?? 'default'}`;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((state) => {
          const k = key(item.productId, item.variant);
          const existing = state.items.find(
            (i) => key(i.productId, i.variant) === k
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                key(i.productId, i.variant) === k
                  ? { ...i, qty: i.qty + item.qty }
                  : i
              ),
            };
          }
          return { items: [...state.items, item] };
        }),
      remove: (id, variant) =>
        set((s) => ({
          items: s.items.filter(
            (i) => key(i.productId, i.variant) !== key(id, variant)
          ),
        })),
      setQty: (id, qty, variant) =>
        set((s) => ({
          items: s.items.map((i) =>
            key(i.productId, i.variant) === key(id, variant)
              ? { ...i, qty: Math.max(1, qty) }
              : i
          ),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: 'driftline-cart' }
  )
);

export const cartCount = (items: CartItem[]) =>
  items.reduce((n, i) => n + i.qty, 0);

export const cartSubtotal = (items: CartItem[]) =>
  items.reduce((s, i) => s + i.price * i.qty, 0);
