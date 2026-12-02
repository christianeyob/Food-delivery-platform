// app/admin/restaurants/components/RestaurantCard.tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Star,
  Clock,
  MoreHorizontal,
  Eye,
  Trash2,
  Power,
  Package,
  MessageSquare,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Restaurant } from './types';
interface RestaurantCardProps {
  restaurant: Restaurant;
  onToggleStatus: (restaurantId: string) => void;
  onDelete: (restaurantId: string) => void;
  onViewDetails: (restaurant: Restaurant) => void;
  isLoading?: boolean;
}

export function RestaurantCard({
  restaurant,
  onToggleStatus,
  onDelete,
  onViewDetails,
  isLoading = false,
}: RestaurantCardProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const handleDelete = () => {
    onDelete(restaurant.id);
    setIsDeleteOpen(false);
  };

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
        {/* Image */}
        <div className="relative h-44">
          {restaurant.image ? (
            <Image
              src={restaurant.image}
              alt={restaurant.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              unoptimized
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
              <span className="text-5xl">🍽️</span>
            </div>
          )}

          {/* Status Badge */}
          <Badge
            className={cn(
              "absolute top-3 right-3",
              restaurant.isActive ? 'bg-green-500' : 'bg-red-500'
            )}
          >
            {restaurant.isActive ? '● Active' : '● Inactive'}
          </Badge>

          {/* Rating Badge */}
          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-white text-sm px-2 py-1 rounded-full flex items-center gap-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            {restaurant.rating.toFixed(1)}
          </div>

          {/* Delivery Time */}
          <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {restaurant.deliveryTime}
          </div>
        </div>

        {/* Content */}
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg truncate">{restaurant.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-1">
                {restaurant.description || 'No description'}
              </p>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isLoading}>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onViewDetails(restaurant)}>
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onToggleStatus(restaurant.id)}>
                  <Power className="h-4 w-4 mr-2" />
                  {restaurant.isActive ? 'Deactivate' : 'Activate'}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setIsDeleteOpen(true)}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Cuisines */}
          <div className="flex flex-wrap gap-1 mt-3">
            {restaurant.cuisine.slice(0, 3).map((c) => (
              <Badge key={c} variant="secondary" className="text-xs">
                {c}
              </Badge>
            ))}
            {restaurant.cuisine.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{restaurant.cuisine.length - 3}
              </Badge>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Package className="h-3 w-3" />
              <span>{restaurant._count?.orders || 0}</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <MessageSquare className="h-3 w-3" />
              <span>{restaurant._count?.reviews || 0}</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Utensils className="h-3 w-3" />
              <span>{restaurant._count?.menuItems || 0}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Restaurant</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p>
              Are you sure you want to delete <strong>{restaurant.name}</strong>?
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              This will also delete all menu items, orders, and reviews.
              This action cannot be undone.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isLoading}>
              Delete Restaurant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Add missing import
import { Utensils } from 'lucide-react';