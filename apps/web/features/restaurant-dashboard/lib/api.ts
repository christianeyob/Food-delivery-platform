// features/restaurant-dashboard/lib/api.ts
import 'server-only';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function fetchWithAuth(url: string, sessionToken: string) {
  const response = await fetch(url, {
    headers: {
      'Cookie': `better-auth.session_token=${sessionToken}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || `Failed: ${response.status}`);
  }

  return response.json();
}

export const restaurantApi = {
  getDashboard: async (sessionToken: string) =>
    fetchWithAuth(`${API_URL}/api/restaurant-dashboard/dashboard`, sessionToken),

  getMenu: async (sessionToken: string) =>
    fetchWithAuth(`${API_URL}/api/restaurant-dashboard/menu`, sessionToken),

  getOrders: async (sessionToken: string, status?: string) => {
    const url = status
      ? `${API_URL}/api/restaurant-dashboard/orders?status=${status}`
      : `${API_URL}/api/restaurant-dashboard/orders`;
    return fetchWithAuth(url, sessionToken);
  },

  getAnalytics: async (sessionToken: string, days: number = 30) =>
    fetchWithAuth(
      `${API_URL}/api/restaurant-dashboard/analytics?days=${days}`,
      sessionToken
    ),

  getMyRestaurant: async (sessionToken: string) =>
    fetchWithAuth(`${API_URL}/api/restaurant-dashboard/my-restaurant`, sessionToken),
}