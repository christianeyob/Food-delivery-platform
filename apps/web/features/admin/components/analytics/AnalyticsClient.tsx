'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, Calendar, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AnalyticsStats } from './AnalyticsStats';
import { AnalyticsData } from './types';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';

// ✅ Import the exported props types
import type { RevenueChartProps } from './RevenueChart';
import type { OrdersChartProps } from './OrdersChart';
import type { TopCustomersChartProps } from './TopCustomersChart';
import type { TopRestaurantsChartProps } from './TopRestaurantsChart';

// ✅ Pass the types to dynamic()
const RevenueChart = dynamic<RevenueChartProps>(() => import('./RevenueChart').then((module) => module.RevenueChart), { 
  ssr: false,
  loading: () => <div className="h-[300px] bg-muted animate-pulse rounded-xl" />
});
const OrdersChart = dynamic<OrdersChartProps>(() => import('./OrdersChart').then((module) => module.OrdersChart), { 
  ssr: false,
  loading: () => <div className="h-[300px] bg-muted animate-pulse rounded-xl" />
});
const TopCustomersChart = dynamic<TopCustomersChartProps>(
  () => import('./TopCustomersChart').then((module) => module.TopCustomersChart),
  {
    ssr: false,
    loading: () => <div className="h-[300px] bg-muted animate-pulse rounded-xl" />
  }
);
const TopRestaurantsChart = dynamic<TopRestaurantsChartProps>(() => import('./TopRestaurantsChart').then((module) => module.TopRestaurantsChart), { 
  ssr: false,
  loading: () => <div className="h-[300px] bg-muted animate-pulse rounded-xl" />
});

interface AnalyticsClientProps {
  analytics: AnalyticsData;
}

export function AnalyticsClient({ analytics }: AnalyticsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('This Month');

  const handleRefresh = () => {
    setIsRefreshing(true);
    startTransition(() => {
      router.refresh();
      setTimeout(() => setIsRefreshing(false), 1000);
    });
  };

  if (!analytics) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Business insights and metrics</p>
        </div>
        <div className="text-center py-12 text-muted-foreground">
          No analytics data available
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Business insights and metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Calendar className="h-4 w-4 mr-2" />
                {timeRange}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTimeRange('Today')}>Today</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeRange('This Week')}>This Week</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeRange('This Month')}>This Month</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTimeRange('This Year')}>This Year</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <AnalyticsStats analytics={analytics} />

      {/* Charts Row 1 - Revenue and Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RevenueChart data={analytics.monthlyRevenue} />
        </div>
        <div>
          <OrdersChart data={analytics.ordersByStatus} />
        </div>
      </div>

      {/* Charts Row 2 - Top Restaurants and Top Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TopRestaurantsChart data={analytics.topRestaurants} />
        <TopCustomersChart
          data={analytics.topCustomers.map((customer) => ({
            name: customer.name ?? customer.email,
            totalSpent: customer.totalSpent,
          }))}
        />
      </div>
    </div>
  );
}