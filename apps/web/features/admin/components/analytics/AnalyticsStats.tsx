// app/admin/analytics/components/AnalyticsStats.tsx
'use client';

import {
  DollarSign,
  ShoppingBag,
  Users,
  Utensils,
  TrendingUp,
  TrendingDown,
  Target,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { AnalyticsData } from './types';

interface AnalyticsStatsProps {
  analytics: AnalyticsData;
}

export function AnalyticsStats({ analytics }: AnalyticsStatsProps) {
  const stats = [
    {
      title: 'Total Revenue',
      value: `$${(analytics.overview.totalRevenue || 0).toFixed(2)}`,
      trend: '+15.2%',
      trendUp: true,
      icon: DollarSign,
      color: 'bg-green-500',
    },
    {
      title: 'Total Orders',
      value: analytics.overview.totalOrders || 0,
      trend: '+8.3%',
      trendUp: true,
      icon: ShoppingBag,
      color: 'bg-blue-500',
    },
    {
      title: 'Total Users',
      value: analytics.overview.totalUsers || 0,
      trend: '+12.5%',
      trendUp: true,
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      title: 'Avg Order Value',
      value: `$${(analytics.overview.avgOrderValue || 0).toFixed(2)}`,
      trend: '+5.1%',
      trendUp: true,
      icon: TrendingUp,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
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
                  <div
                    className={`flex items-center gap-1 mt-2 text-sm ${
                      stat.trendUp ? 'text-green-500' : 'text-red-500'
                    }`}
                  >
                    {stat.trendUp ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span>{stat.trend}</span>
                    <span className="text-muted-foreground">vs last period</span>
                  </div>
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