// features/reviews/lib/api.ts
'use client';

import { Review } from '@/types';

export const reviewsApi = {
  create: async (data: {
    orderId: string;
    restaurantId: string;
    rating: number;
    comment?: string;
  }): Promise<Review> => {
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(error.message || 'Failed to create review');
    }

    return response.json();
  },

  getRestaurantReviews: async (restaurantId: string): Promise<Review[]> => {
    try {
      const response = await fetch(`/api/reviews/restaurant/${restaurantId}`, {
        credentials: 'include',
      });

      // ✅ Gracefully handle missing reviews or unauthorized guests
      if (response.status === 404 || response.status === 401) {
        return [];
      }

      if (!response.ok) {
        throw new Error('Failed to fetch reviews');
      }

      return await response.json();
    } catch (error) {
      console.error('🔍 [reviewsApi] Get reviews error:', error);
      return []; // Return empty array so UI doesn't crash
    }
  },

  getReviewByOrder: async (orderId: string): Promise<Review | null> => {
    try {
      const response = await fetch(`/api/reviews/order/${orderId}`, {
        credentials: 'include',
      });

      if (response.status === 404 || response.status === 401) {
        return null;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch review');
      }

      return await response.json();
    } catch (error) {
      console.error('🔍 [reviewsApi] Get review error:', error);
      return null;
    }
  },

  deleteReview: async (reviewId: string): Promise<void> => {
    const response = await fetch(`/api/reviews/${reviewId}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(error.message || 'Failed to delete review');
    }
  },
};