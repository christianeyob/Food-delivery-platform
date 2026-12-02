// web/lib/orders.ts
'use client';

import { Order, CreateOrderDto } from '@/types';

export const ordersApi = {
  create: async (data: CreateOrderDto): Promise<Order> => {
    console.log('🔍 [ordersApi] Creating order:', data);
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      console.error('🔍 [ordersApi] Create error:', error);
      throw new Error(error.message || 'Failed to create order');
    }

    const result = await response.json();
    console.log('🔍 [ordersApi] Create success:', result);
    return result;
  },

  getAll: async (): Promise<Order[]> => {
    console.log('🔍 [ordersApi] GET /api/orders');
    try {
      const response = await fetch('/api/orders', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('🔍 [ordersApi] Response status:', response.status);

      if (response.status === 401) {
        console.log('🔍 [ordersApi] Unauthorized - redirecting to login');
        return [];
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch orders: ${response.status}`);
      }

      const data = await response.json();
      console.log('🔍 [ordersApi] Got orders:', data.length);
      return data;
    } catch (error) {
      console.error('🔍 [ordersApi] Get all error:', error);
      return [];
    }
  },

  getOne: async (id: string): Promise<Order> => {
    console.log('🔍 [ordersApi] GET /api/orders/' + id);
    const response = await fetch(`/api/orders/${id}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      console.error('🔍 [ordersApi] Get one error:', response.status);
      throw new Error('Failed to fetch order');
    }

    const data = await response.json();
    console.log('🔍 [ordersApi] Got order:', data);
    return data;
  },

  cancel: async (id: string): Promise<Order> => {
    console.log('🔍 [ordersApi] POST /api/orders/' + id + '/cancel');
    const response = await fetch(`/api/orders/${id}/cancel`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      console.error('🔍 [ordersApi] Cancel error:', error);
      throw new Error(error.message || 'Failed to cancel order');
    }

    const data = await response.json();
    console.log('🔍 [ordersApi] Cancel success:', data);
    return data;
  },

  updateStatus: async (id: string, status: string): Promise<Order> => {
    console.log('🔍 [ordersApi] PATCH /api/orders/' + id + '/status', { status });
    const response = await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      console.error('🔍 [ordersApi] Update status error:', error);
      throw new Error(error.message || 'Failed to update order status');
    }

    const data = await response.json();
    console.log('🔍 [ordersApi] Update status success:', data);
    return data;
  },
};