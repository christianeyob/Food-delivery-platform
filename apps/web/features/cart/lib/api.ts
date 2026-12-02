// web/lib/api/cart.ts
'use client';

import { Cart, CartItem } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const cartApi = {
  getCart: async (): Promise<Cart> => {
    const response = await fetch(`${API_URL}/api/cart`, {
      credentials: 'include',
    });
    if (!response.ok) {
      throw new Error('Failed to fetch cart');
    }
    return response.json();
  },

  addToCart: async (menuItemId: string, quantity: number, specialInstructions?: string): Promise<CartItem> => {
    const response = await fetch(`${API_URL}/api/cart/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ menuItemId, quantity, specialInstructions }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to add to cart');
    }
    return response.json();
  },

  updateItem: async (itemId: string, quantity: number, specialInstructions?: string): Promise<CartItem> => {
    const response = await fetch(`${API_URL}/api/cart/${itemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ quantity, specialInstructions }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update cart');
    }
    return response.json();
  },

  removeItem: async (itemId: string): Promise<void> => {
    const response = await fetch(`${API_URL}/api/cart/${itemId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to remove item');
    }
  },

  clearCart: async (): Promise<void> => {
    const response = await fetch(`${API_URL}/api/cart`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to clear cart');
    }
  },
};