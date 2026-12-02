// app/(restaurant)/components/dashboard/DashboardClient.tsx
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, Power, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { DashboardStats } from './DashboardStats';
import { RecentOrders } from './RecentOrders';
import { TopItems } from './TopItems';
import { cn } from '@/lib/utils';
import { toggleRestaurantStatusAction } from '../lib/actions';
interface DashboardClientProps {
  data: {
    restaurant: any;
    stats: any;
    recentOrders: any[];
    topMenuItems: any[];
  };
}

export function DashboardClient({ data }: DashboardClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    startTransition(() => {
      router.refresh();
      setTimeout(() => setIsRefreshing(false), 1000);
    });
  };

   const handleToggleOpen = async () => {
    startTransition(async () => {
      try {
        await toggleRestaurantStatusAction(); // ✅ Call it
        toast.success(
          data.restaurant.isActive
            ? 'Restaurant is now closed'
            : 'Restaurant is now open'
        );
        router.refresh();
      } catch (error) {
        toast.error('Failed to toggle restaurant status');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center text-white">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {data.restaurant.name}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                className={cn(
                  data.restaurant.isActive
                    ? 'bg-green-500'
                    : 'bg-red-500'
                )}
              >
                {data.restaurant.isActive ? '● Open' : '● Closed'}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {data.restaurant.rating.toFixed(1)} ⭐
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={data.restaurant.isActive ? 'destructive' : 'default'}
            size="sm"
            onClick={handleToggleOpen}
            disabled={isPending}
            className={cn(
              !data.restaurant.isActive &&
                'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
            )}
          >
            <Power className="h-4 w-4 mr-2" />
            {data.restaurant.isActive ? 'Close Restaurant' : 'Open Restaurant'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isPending || isRefreshing}
          >
            <RefreshCw
              className={cn(
                'h-4 w-4 mr-2',
                (isPending || isRefreshing) && 'animate-spin'
              )}
            />
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <DashboardStats stats={data.stats} />

      {/* Recent Orders & Top Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentOrders orders={data.recentOrders} />
        <TopItems items={data.topMenuItems} />
      </div>
    </div>
  );
}