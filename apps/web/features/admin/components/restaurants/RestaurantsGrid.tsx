// app/admin/restaurants/components/RestaurantsGrid.tsx
'use client';

import { Restaurant } from './types';
import { RestaurantCard } from './RestaurantCard';
import { Utensils } from 'lucide-react';

interface RestaurantsGridProps {
  restaurants: Restaurant[];
  onToggleStatus: (restaurantId: string) => void;
  onDelete: (restaurantId: string) => void;
  onViewDetails: (restaurant: Restaurant) => void;
  isLoading?: boolean;
}

export function RestaurantsGrid({
  restaurants,
  onToggleStatus,
  onDelete,
  onViewDetails,
  isLoading = false,
}: RestaurantsGridProps) {
  if (restaurants.length === 0) {
    return (
      <div className="text-center py-12 bg-muted/30 rounded-xl">
        <Utensils className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-lg font-medium">No restaurants found</p>
        <p className="text-sm text-muted-foreground">
          Try adjusting your filters or add a new restaurant
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {restaurants.map((restaurant) => (
        <RestaurantCard
          key={restaurant.id}
          restaurant={restaurant}
          onToggleStatus={onToggleStatus}
          onDelete={onDelete}
          onViewDetails={onViewDetails}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}