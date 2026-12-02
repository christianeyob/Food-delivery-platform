// app/admin/restaurants/components/RestaurantDetailsDialog.tsx
'use client';

import Image from 'next/image';
import {
  Star,
  Clock,
  MapPin,
  Phone,
  Mail,
  DollarSign,
  Package,
  MessageSquare,
  Utensils,
  Power,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Restaurant } from './types';
import { cn } from '@/lib/utils';

interface RestaurantDetailsDialogProps {
  restaurant: Restaurant | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleStatus: (restaurantId: string) => void;
}

export function RestaurantDetailsDialog({
  restaurant,
  open,
  onOpenChange,
  onToggleStatus,
}: RestaurantDetailsDialogProps) {
  if (!restaurant) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{restaurant.name}</span>
            <Badge className={restaurant.isActive ? 'bg-green-500' : 'bg-red-500'}>
              {restaurant.isActive ? '● Active' : '● Inactive'}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Banner Image */}
          {restaurant.bannerImage && (
            <div className="relative h-48 rounded-lg overflow-hidden">
              <Image
                src={restaurant.bannerImage}
                alt={restaurant.name}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          )}

          {/* Rating & Delivery */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1.5 rounded-lg">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{restaurant.rating.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg">
              <Clock className="h-4 w-4 text-blue-500" />
              <span>{restaurant.deliveryTime}</span>
            </div>
            <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-lg">
              <DollarSign className="h-4 w-4 text-green-500" />
              <span>{restaurant.priceRange}</span>
            </div>
          </div>

          <Separator />

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <Package className="h-5 w-5 mx-auto mb-1 text-blue-500" />
              <p className="text-2xl font-bold">{restaurant._count?.orders || 0}</p>
              <p className="text-xs text-muted-foreground">Orders</p>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <MessageSquare className="h-5 w-5 mx-auto mb-1 text-purple-500" />
              <p className="text-2xl font-bold">{restaurant._count?.reviews || 0}</p>
              <p className="text-xs text-muted-foreground">Reviews</p>
            </div>
            <div className="text-center p-3 bg-muted/50 rounded-lg">
              <Utensils className="h-5 w-5 mx-auto mb-1 text-orange-500" />
              <p className="text-2xl font-bold">{restaurant._count?.menuItems || 0}</p>
              <p className="text-xs text-muted-foreground">Menu Items</p>
            </div>
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-sm text-muted-foreground">
              {restaurant.description || 'No description available'}
            </p>
          </div>

          <Separator />

          {/* Cuisines */}
          <div>
            <h3 className="font-semibold mb-2">Cuisine Types</h3>
            <div className="flex flex-wrap gap-2">
              {restaurant.cuisine.map((c) => (
                <Badge key={c} variant="secondary">{c}</Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold mb-3">Contact Information</h3>
            <div className="space-y-2 text-sm">
              {restaurant.address && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{restaurant.address}</span>
                </div>
              )}
              {restaurant.phone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{restaurant.phone}</span>
                </div>
              )}
              {restaurant.email && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>{restaurant.email}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant={restaurant.isActive ? 'outline' : 'default'}
            onClick={() => {
              onToggleStatus(restaurant.id);
              onOpenChange(false);
            }}
            className={cn(
              !restaurant.isActive && "bg-gradient-to-r from-orange-500 to-red-500"
            )}
          >
            <Power className="h-4 w-4 mr-2" />
            {restaurant.isActive ? 'Deactivate Restaurant' : 'Activate Restaurant'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}