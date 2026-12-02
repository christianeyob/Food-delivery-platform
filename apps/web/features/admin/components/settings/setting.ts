// app/admin/settings/actions.ts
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

export async function updateSettings(section: string, data: unknown) {
  const sessionToken = await getSessionToken();

  const response = await fetch(`${API_URL}/api/admin/settings`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `better-auth.session_token=${sessionToken}`,
    },
    body: JSON.stringify({ section, data }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Failed to update settings');
  }

  revalidatePath('/admin/settings');
  return response.json();
}