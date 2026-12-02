// features/reviews/components/review-list.tsx
'use client';

import { useEffect, useState } from 'react';
import { Review } from '@/types';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, Trash2, Loader2, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/provider';
import { reviewsApi } from '../lib/api';

interface ReviewListProps {
  restaurantId: string;
}

export function ReviewList({ restaurantId }: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    // 1. Wait for auth to finish loading
    if (authLoading) return;

    // 2. If there is no user, stop loading and show empty state
    if (!user) {
      setLoading(false);
      return;
    }

    // 3. Only fetch if a user is logged in
    if (restaurantId) {
      loadReviews();
    }
  }, [restaurantId, user, authLoading]);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const data = await reviewsApi.getRestaurantReviews(restaurantId);
      setReviews(data || []);
    } catch (error) {
      console.error('Failed to load reviews:', error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    
    try {
      await reviewsApi.deleteReview(reviewId);
      toast.success('Review deleted');
      await loadReviews();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete review');
    }
  };

  // 4. If loading auth OR loading reviews, show spinner
  if (loading || authLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  // 5. If no reviews OR no user, show empty state
  if (!reviews || reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No reviews yet</p>
        <p className="text-sm text-muted-foreground mt-1">
          Be the first to review this restaurant!
        </p>
      </div>
    );
  }

  // Calculate average rating
  const averageRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    percentage: (reviews.filter(r => r.rating === star).length / reviews.length) * 100,
  }));

  return (
    <div className="space-y-6">
      {/* Average Rating Summary */}
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6 p-6 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
        <div className="text-center md:text-left">
          <div className="text-4xl font-bold text-orange-600">{averageRating.toFixed(1)}</div>
          <div className="flex items-center gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-5 w-5 ${
                  star <= Math.round(averageRating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700'
                }`}
              />
            ))}
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
          </div>
        </div>
        
        <div className="flex-1 w-full max-w-md">
          {ratingDistribution.map(({ star, count, percentage }) => (
            <div key={star} className="flex items-center gap-2 text-sm">
              <span className="w-8 text-right">{star}★</span>
              <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-8 text-xs text-muted-foreground">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Individual Reviews */}
      <div className="space-y-4">
        {reviews.map((review) => {
          const initials = review.customer.name
            ? review.customer.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
            : (review.customerId?.slice(0, 2).toUpperCase() || 'U');

          return (
            <Card key={review.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={review.customer.image || undefined} />
                  <AvatarFallback className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <p className="font-medium">{review.customer.name || 'Anonymous'}</p>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(review.createdAt), 'MMM d, yyyy')}
                      </span>
                      {user && user.id === review.customerId && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                          onClick={() => handleDelete(review.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="mt-2 text-muted-foreground leading-relaxed">
                      {review.comment}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}