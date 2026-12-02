// web/store/cart.ts
'use client';

import { create } from 'zustand';
import { Cart } from '@/types';
import { cartApi } from '../lib/api';

interface CartStore {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;
  loadCart: () => Promise<void>;
  addItem: (menuItemId: string, quantity: number, specialInstructions?: string) => Promise<void>;
  updateItem: (itemId: string, quantity: number, specialInstructions?: string) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  cart: null,
  isLoading: false,
  error: null,

  loadCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const cart = await cartApi.getCart();
      set({ cart, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load cart', 
        isLoading: false 
      });
    }
  },

  addItem: async (menuItemId: string, quantity: number, specialInstructions?: string) => {
    set({ isLoading: true, error: null });
    try {
      await cartApi.addToCart(menuItemId, quantity, specialInstructions);
      await get().loadCart();
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to add item', 
        isLoading: false 
      });
      throw error;
    }
  },

  updateItem: async (itemId: string, quantity: number, specialInstructions?: string) => {
    set({ isLoading: true, error: null });
    try {
      await cartApi.updateItem(itemId, quantity, specialInstructions);
      await get().loadCart();
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update item', 
        isLoading: false 
      });
      throw error;
    }
  },

  removeItem: async (itemId: string) => {
    set({ isLoading: true, error: null });
    try {
      await cartApi.removeItem(itemId);
      await get().loadCart();
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to remove item', 
        isLoading: false 
      });
      throw error;
    }
  },

  clearCart: async () => {
    set({ isLoading: true, error: null });
    try {
      await cartApi.clearCart();
      set({ cart: null, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to clear cart', 
        isLoading: false 
      });
      throw error;
    }
  },

  getTotalItems: () => {
    const { cart } = get();
    if (!cart) return 0;
    return cart.items.reduce((total, item) => total + item.quantity, 0);
  },

  getTotalPrice: () => {
    const { cart } = get();
    if (!cart) return 0;
    return cart.summary.total;
  },
}));