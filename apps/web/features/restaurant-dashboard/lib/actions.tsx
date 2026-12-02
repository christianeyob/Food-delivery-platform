/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function getAuthHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get('better-auth.session_token');
  if (!token) throw new Error('Unauthorized');
  return { 'Cookie': `better-auth.session_token=${token.value}`, 'Content-Type': 'application/json' };
}

// MENU ACTIONS
export async function createMenuItemAction(data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/restaurant-dashboard/menu`, { method: 'POST', headers, body: JSON.stringify(data) });
  if (!res.ok) throw new Error('Failed to create item');
  revalidatePath('/restaurant/menu');
  return res.json();
}

export async function updateMenuItemAction(id: string, data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/restaurant-dashboard/menu/${id}`, { method: 'PATCH', headers, body: JSON.stringify(data) });
  if (!res.ok) throw new Error('Failed to update item');
  revalidatePath('/restaurant/menu');
  return res.json();
}

export async function deleteMenuItemAction(id: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/restaurant-dashboard/menu/${id}`, { method: 'DELETE', headers });
  if (!res.ok) throw new Error('Failed to delete item');
  revalidatePath('/restaurant/menu');
}

// ORDER ACTIONS
export async function updateOrderStatusAction(id: string, status: string) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/restaurant-dashboard/orders/${id}/status`, { method: 'PATCH', headers, body: JSON.stringify({ status }) });
  if (!res.ok) throw new Error('Failed to update order');
  revalidatePath('/restaurant/orders');
  return res.json();
}

// TOGGLE OPEN/CLOSED

export async function toggleRestaurantStatusAction() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('better-auth.session_token');
  
  if (!sessionToken) throw new Error('Unauthorized');

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/restaurant-dashboard/toggle-open`, {
    method: 'PATCH',
    headers: {
      'Cookie': `better-auth.session_token=${sessionToken.value}`
    }
  });

  if (!res.ok) throw new Error('Failed to toggle restaurant status');
  return res.json();
}
export async function updateRestaurantAction(data: any) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/restaurant-dashboard/settings`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to update restaurant settings');
  revalidatePath('/restaurant/settings');
  revalidatePath('/restaurant');
  return res.json();
}