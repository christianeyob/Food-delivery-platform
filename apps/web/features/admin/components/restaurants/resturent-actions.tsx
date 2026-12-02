// app/admin/restaurants/actions.ts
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

export async function toggleRestaurantStatus(restaurantId: string) {
  const sessionToken = await getSessionToken();

  const response = await fetch(
    `${API_URL}/api/admin/restaurants/${restaurantId}/toggle-status`,
    {
      method: 'PATCH',
      headers: {
        'Cookie': `better-auth.session_token=${sessionToken}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Failed to toggle restaurant status');
  }

  revalidatePath('/admin/restaurants');
  revalidatePath('/admin');
  
  return response.json();
}

export async function deleteRestaurant(restaurantId: string) {
  const sessionToken = await getSessionToken();

  const response = await fetch(
    `${API_URL}/api/admin/restaurants/${restaurantId}`,
    {
      method: 'DELETE',
      headers: {
        'Cookie': `better-auth.session_token=${sessionToken}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Failed to delete restaurant');
  }

  revalidatePath('/admin/restaurants');
  revalidatePath('/admin');
  
  return response.json();
}