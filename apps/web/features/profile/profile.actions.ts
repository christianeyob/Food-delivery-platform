// lib/actions/profile.actions.ts
'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { UpdateProfileInput, ChangePasswordInput, User } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Get full profile
export async function getFullProfile(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('better-auth.session_token');
    
    if (!token) return null;
    
    const response = await fetch(`${API_URL}/api/users/profile`, {
      headers: {
        'Cookie': `better-auth.session_token=${token.value}`,
      },
    });
    
    if (!response.ok) return null;
    
    const data = await response.json();
    return data.user;
  } catch (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
}

// Update profile
export async function updateProfile(data: UpdateProfileInput): Promise<User> {
  const cookieStore = await cookies();
  const token = cookieStore.get('better-auth.session_token');
  
  if (!token) {
    throw new Error('Not authenticated');
  }
  
  const response = await fetch(`${API_URL}/api/users/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `better-auth.session_token=${token.value}`,
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update profile');
  }
  
  const result = await response.json();
  revalidatePath('/profile');
  
  return result.user;
}

// Change password
export async function changePassword(data: ChangePasswordInput): Promise<{ message: string }> {
  const cookieStore = await cookies();
  const token = cookieStore.get('better-auth.session_token');
  
  if (!token) {
    throw new Error('Not authenticated');
  }
  
  const response = await fetch(`${API_URL}/api/users/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `better-auth.session_token=${token.value}`,
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to change password');
  }
  
  return await response.json();
}