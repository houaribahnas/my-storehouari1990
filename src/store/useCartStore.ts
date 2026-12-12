import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { EcommapsCart } from '@ecommaps/client';

interface CartState {
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;

  cart: EcommapsCart | null;
  isLoading: boolean;
  setCart: (cart: EcommapsCart | null) => void;
  setLoading: (loading: boolean) => void;

  itemsCount: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
     (set, get) => ({
    // UI state
    isOpen: false,
    openCart: () => set({ isOpen: true }),
    closeCart: () => set({ isOpen: false }),
    toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

    // Cart data
    cart: null,
    isLoading: false,
    setCart: (cart) => set({ cart }),
    setLoading: (isLoading) => set({ isLoading }),

    // Computed helpers
    itemsCount: () => {
      const cart = get().cart as { items?: Array<{ quantity?: number }> } | null;
      if (!cart?.items) return 0;
      return cart.items.reduce((acc, item) => acc + Number(item.quantity || 0), 0);
    },
    subtotal: () => {
      const cart = get().cart as {
        items?: Array<{
          quantity?: number;
          price?: number | string;
          unitPrice?: number | string;
          product?: { price?: number | string };
        }>;
      } | null;
      if (!cart?.items) return 0;
      return cart.items.reduce((acc, item) => {
        const rawPrice = item.price ?? item.unitPrice ?? item.product?.price ?? 0;
        const numericPrice = Number(String(rawPrice).replace(/[^\d.-]/g, "")) || 0;
        return acc + numericPrice * Number(item.quantity || 0);
      }, 0);
    },
  }),
  {
    name: 'ecommaps-cart-storage',
    storage: createJSONStorage(() => localStorage),
    partialize: (state) => ({ cart: state.cart }),
  }
)
);

