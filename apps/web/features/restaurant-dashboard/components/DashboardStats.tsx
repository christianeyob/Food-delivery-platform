// app/(restaurant)/components/dashboard/DashboardStats.tsx
'use client';

import {
  DollarSign,
  ShoppingBag,
  Clock,
  Star,
  TrendingUp,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface DashboardStatsProps {
  stats: {
    totalOrders: number;
    todayOrders: number;
    pendingOrders: number;
    totalRevenue: number;
    todayRevenue: number;
    avgRating: number;
  };
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  const statCards = [
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      subtitle: `${stats.todayOrders} today`,
      icon: ShoppingBag,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Revenue',
      value: `$${(stats.totalRevenue || 0).toFixed(2)}`,
      subtitle: `$${(stats.todayRevenue || 0).toFixed(2)} today`,
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders,
      subtitle: 'Need attention',
      icon: Clock,
      color: 'bg-yellow-500',
    },
    {
      title: 'Average Rating',
      value: `${(stats.avgRating || 0).toFixed(1)} ⭐`,
      subtitle: 'Customer satisfaction',
      icon: Star,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.subtitle}
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg text-white`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}