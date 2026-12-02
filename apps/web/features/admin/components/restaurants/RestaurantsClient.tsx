// app/admin/restaurants/components/RestaurantsClient.tsx
'use client';

import { useState, useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RestaurantsFilters } from './RestaurantsFilters';
import { RestaurantsGrid } from './RestaurantsGrid';
import { RestaurantDetailsDialog } from './RestaurantDetailsDialog';
import { Restaurant } from './types';
import { toggleRestaurantStatus, deleteRestaurant } from './resturent-actions';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface RestaurantsClientProps {
  initialRestaurants: Restaurant[];
}

export function RestaurantsClient({ initialRestaurants }: RestaurantsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Filter restaurants
  const filteredRestaurants = useMemo(() => {
    return initialRestaurants.filter(restaurant => {
      const matchesSearch = !searchTerm ||
        restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        restaurant.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        restaurant.cuisine.some(c => c.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = 
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && restaurant.isActive) ||
        (statusFilter === 'INACTIVE' && !restaurant.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [initialRestaurants, searchTerm, statusFilter]);

  // Stats
  const stats = useMemo(() => ({
    total: initialRestaurants.length,
    active: initialRestaurants.filter(r => r.isActive).length,
    inactive: initialRestaurants.filter(r => !r.isActive).length,
    avgRating: initialRestaurants.length > 0
      ? initialRestaurants.reduce((acc, r) => acc + r.rating, 0) / initialRestaurants.length
      : 0,
  }), [initialRestaurants]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    startTransition(() => {
      router.refresh();
      setTimeout(() => setIsRefreshing(false), 1000);
    });
  };

  const handleToggleStatus = (restaurantId: string) => {
    startTransition(async () => {
      try {
        await toggleRestaurantStatus(restaurantId);
        toast.success('Restaurant status updated');
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to update');
      }
    });
  };

  const handleDelete = (restaurantId: string) => {
    startTransition(async () => {
      try {
        await deleteRestaurant(restaurantId);
        toast.success('Restaurant deleted successfully');
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to delete');
      }
    });
  };

  const handleViewDetails = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setIsDetailsOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Restaurants</h1>
          <p className="text-muted-foreground">
            Manage {stats.total} restaurants
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isPending || isRefreshing}
          >
            <RefreshCw className={cn(
              "h-4 w-4 mr-2",
              (isPending || isRefreshing) && "animate-spin"
            )} />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button className="bg-gradient-to-r from-orange-500 to-red-500">
            <Plus className="h-4 w-4 mr-2" />
            Add Restaurant
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <p className="text-sm text-muted-foreground">Active</p>
          <p className="text-2xl font-bold text-green-600">{stats.active}</p>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <p className="text-sm text-muted-foreground">Inactive</p>
          <p className="text-2xl font-bold text-red-600">{stats.inactive}</p>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
          <p className="text-sm text-muted-foreground">Avg Rating</p>
          <p className="text-2xl font-bold text-orange-600">
            {stats.avgRating.toFixed(1)} ⭐
          </p>
        </div>
      </div>

      {/* Filters */}
      <RestaurantsFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      {/* Grid */}
      <RestaurantsGrid
        restaurants={filteredRestaurants}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDelete}
        onViewDetails={handleViewDetails}
        isLoading={isPending}
      />

      {/* Details Dialog */}
      <RestaurantDetailsDialog
        restaurant={selectedRestaurant}
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        onToggleStatus={handleToggleStatus}
      />
    </div>
  );
}