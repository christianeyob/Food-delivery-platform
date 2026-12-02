// web/components/restaurant-card.tsx
'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { Star, Clock, Heart, MessageCircle } from 'lucide-react';
import { useState } from 'react';

interface RestaurantCardProps {
  restaurant: {
    id: string;
    name: string;
    rating: number;
    time: string;
    description: string;
    cuisines: string[];
    emoji: string;
    image?: string;
    reviewCount?: number; // ✅ Optional
  };
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const [isLiked, setIsLiked] = useState(false);

  // ✅ Safely format rating
  const formattedRating = restaurant.rating ? restaurant.rating.toFixed(1) : 'New';
  const hasReviews = restaurant.reviewCount && restaurant.reviewCount > 0;

  return (
    <Card className="group overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 bg-white dark:bg-gray-900 border-0">
      <div className="relative h-48 overflow-hidden">
        {restaurant.image ? (
          <Image
            src={restaurant.image}
            alt={restaurant.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            unoptimized={process.env.NODE_ENV === 'development'}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
            <span className="text-6xl">{restaurant.emoji}</span>
          </div>
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {/* Rating Badge */}
        <div className="absolute top-3 left-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5">
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-semibold text-white">
            {formattedRating}
          </span>
          {hasReviews && (
            <span className="text-xs text-white/70 ml-1">
              ({restaurant.reviewCount})
            </span>
          )}
        </div>

        {/* Like Button */}
        <button
          onClick={() => setIsLiked(!isLiked)}
          className="absolute top-3 right-3 glass rounded-full p-2 hover:scale-110 transition-transform"
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              isLiked ? 'fill-red-500 text-red-500' : 'text-white'
            }`}
          />
        </button>

        {/* Delivery Time */}
        <div className="absolute bottom-3 left-3 glass rounded-full px-3 py-1.5 flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-white" />
          <span className="text-sm font-medium text-white">{restaurant.time}</span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <Link href={`/restaurants/${restaurant.id}`} className="flex-1">
            <h3 className="text-lg font-semibold hover:text-primary transition-colors line-clamp-1">
              {restaurant.name}
            </h3>
          </Link>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {restaurant.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {restaurant.cuisines?.slice(0, 3).map((cuisine) => (
            <Badge key={cuisine} variant="secondary" className="text-xs">
              {cuisine}
            </Badge>
          ))}
          {restaurant.cuisines?.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{restaurant.cuisines.length - 3}
            </Badge>
          )}
        </div>

        <div className="flex gap-2">
          <Link href={`/restaurants/${restaurant.id}`} className="flex-1">
            <Button className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/25">
              View Menu
            </Button>
          </Link>
          <Link href={`/restaurants/${restaurant.id}#reviews`}>
            <Button variant="outline" size="icon">
              <MessageCircle className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}