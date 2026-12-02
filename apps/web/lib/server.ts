// web/lib/server.ts
import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { User } from '@/types';
import { Restaurant, RestaurantWithMenu } from '@/types/restaurant';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// ============================================
// AUTH FUNCTIONS
// ============================================
export const getServerUser = cache(
  async (): Promise<User | null> => {
    try {
      console.log(
        "🔍 [Server] getServerUser called",
      );

      const cookieStore = await cookies();

      const cookieHeader = cookieStore
        .getAll()
        .map(
          ({ name, value }) =>
            `${name}=${encodeURIComponent(value)}`,
        )
        .join("; ");

      if (!cookieHeader) {
        console.log(
          "🔍 [Server] No cookies found",
        );

        return null;
      }

      const response = await fetch(
        `${API_URL}/api/users/me`,
        {
          headers: {
            Cookie: cookieHeader,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        },
      );

      if (!response.ok) {
        console.log(
          "🔍 [Server] Response not OK:",
          response.status,
        );

        return null;
      }

      const data = await response.json();

      console.log(
        "🔍 [Server] User data:",
        data,
      );

      return data.user ?? null;
    } catch (error) {
      console.log(
        "🔍 [Server] Error fetching user:",
        error,
      );

      return null;
    }
  },
);

// ============================================
// RESTAURANT FUNCTIONS
// ============================================

export async function getRestaurants(): Promise<Restaurant[]> {
  try {
    console.log('🔍 Fetching all restaurants from:', `${API_URL}/api/restaurants`);
    
    const response = await fetch(`${API_URL}/api/restaurants`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(5000),
    });
    
    console.log('🔍 Response status:', response.status);
    
    if (!response.ok) {
      console.log('🔍 Failed to fetch restaurants');
      return [];
    }
    
    const data = await response.json();
    console.log('🔍 Restaurants count:', data.length);
    return data;
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    return [];
  }
}

export async function getRestaurantById(id: string): Promise<RestaurantWithMenu | null> {
  try {
    console.log('🔍 Fetching restaurant:', id);
    
    const response = await fetch(`${API_URL}/api/restaurants/${id}`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      console.log('🔍 Restaurant not found:', response.status);
      return null;
    }
    
    const data = await response.json();
    console.log('🔍 Restaurant data:', data.name);
    return data;
  } catch (error) {
    console.error('Error fetching restaurant:', error);
    return null;
  }
}

export async function searchRestaurants(query: string): Promise<Restaurant[]> {
  if (!query) return [];
  
  try {
    const response = await fetch(`${API_URL}/api/restaurants/search?q=${encodeURIComponent(query)}`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      return [];
    }
    
    return response.json();
  } catch (error) {
    console.error('Error searching restaurants:', error);
    return [];
  }
}

// Helper function for emoji mapping
export function getCuisineEmoji(cuisine: string): string {
  const emojiMap: Record<string, string> = {
    'Italian': '🍕',
    'Pizza': '🍕',
    'Japanese': '🍣',
    'Sushi': '🍣',
    'American': '🍔',
    'Burgers': '🍔',
    'Mexican': '🌮',
    'Tacos': '🌮',
    'Indian': '🍛',
    'Curry': '🍛',
    'Chinese': '🥡',
    'Thai': '🍜',
    'Mediterranean': '🥙',
    'Fast Food': '🍟',
    'Asian': '🥢',
    'Vietnamese': '🍜',
    'Korean': '🍚',
    'Spanish': '🥘',
    'Greek': '🥗',
    'French': '🥖',
    'German': '🥨',
    'Turkish': '🥙',
    'Middle Eastern': '🥙',
    'Seafood': '🦐',
    'Vegetarian': '🥬',
    'Vegan': '🌱',
    'Gluten Free': '🌾',
    'Desserts': '🍰',
    'Bakery': '🥐',
    'Cafe': '☕',
    'Coffee': '☕',
    'Tea': '🍵',
    'Juice': '🧃',
    'Smoothies': '🥤',
  };
  
  return emojiMap[cuisine] || '🍽️';
}