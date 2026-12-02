// features/driver/lib/api.ts
import 'server-only';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function fetchWithAuth(url: string, sessionToken: string) {
  const res = await fetch(url, {
    headers: {
      'Cookie': `better-auth.session_token=${sessionToken}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

export const driverApi = {
  getAvailableOrders: async (sessionToken: string) =>
    fetchWithAuth(`${API_URL}/api/driver/available`, sessionToken),

  getMyDeliveries: async (sessionToken: string) =>
    fetchWithAuth(`${API_URL}/api/driver/deliveries`, sessionToken),
};