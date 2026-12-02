// lib/api/admin-server.ts
import 'server-only';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const adminApi = {
  getDashboard: async (sessionToken: string) => {
    console.log('🔍 [Server] Fetching dashboard...');
    const response = await fetch(`${API_URL}/api/admin/dashboard`, {
      headers: {
        'Cookie': `better-auth.session_token=${sessionToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store', // Don't cache dashboard data
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('🔍 [Server] Dashboard error:', error);
      throw new Error(`Failed to fetch dashboard: ${response.status}`);
    }

    const data = await response.json();
    console.log('🔍 [Server] Dashboard data:', data);
    return data;
  },

  getUsers: async (sessionToken: string) => {
    const response = await fetch(`${API_URL}/api/admin/users`, {
      headers: {
        'Cookie': `better-auth.session_token=${sessionToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Failed to fetch users');
    return response.json();
  },

  getOrders: async (sessionToken: string) => {
    const response = await fetch(`${API_URL}/api/admin/orders`, {
      headers: {
        'Cookie': `better-auth.session_token=${sessionToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
  },
  getOrderById: async (sessionToken: string, orderId: string) => {
  const response = await fetch(`${API_URL}/api/admin/orders/${orderId}`, {
    headers: {
      'Cookie': `better-auth.session_token=${sessionToken}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch order: ${response.status}`);
  }

  return response.json();
  },

  getAdminRestaurants: async (sessionToken: string) => {
    const response = await fetch(`${API_URL}/api/admin/restaurants`, {
      headers: {
        'Cookie': `better-auth.session_token=${sessionToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Failed to fetch restaurants');
    return response.json();
  },

  getAnalytics: async (sessionToken: string) => {
    const response = await fetch(`${API_URL}/api/admin/analytics`, {
      headers: {
        'Cookie': `better-auth.session_token=${sessionToken}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Failed to fetch analytics');
    return response.json();
  },
  
};