// app/admin/orders/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function getSessionToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get('better-auth.session_token');
  if (!token) throw new Error('Unauthorized');
  return token.value;
}

export async function updateOrderStatus(orderId: string, status: string) {
  const sessionToken = await getSessionToken();

  const response = await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `better-auth.session_token=${sessionToken}`,
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Failed to update order status');
  }

  revalidatePath('/admin/orders');
  revalidatePath('/admin');
  
  return response.json();
}