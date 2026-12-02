// features/driver/lib/actions.ts
'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get('better-auth.session_token');
  if (!token) throw new Error('Unauthorized');
  return { 'Cookie': `better-auth.session_token=${token.value}`, 'Content-Type': 'application/json' };
}

export async function toggleDriverStatusAction() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/driver/status`, { method: 'PATCH', headers });
  if (!res.ok) throw new Error('Failed to toggle status');
  revalidatePath('/driver');
  return res.json();
}

export async function acceptOrderAction(orderId: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/driver/accept/${orderId}`, { method: 'PATCH', headers });
  if (!res.ok) throw new Error('Failed to accept order');
  revalidatePath('/driver');
  revalidatePath('/driver/deliveries');
  return res.json();
}

export async function updateDeliveryStatusAction(orderId: string, status: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/driver/deliveries/${orderId}/status`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update delivery status');
  revalidatePath('/driver/deliveries');
  return res.json();
}