// app/admin/components/dashboard/DashboardStats.tsx
'use client';

import { DollarSign, ShoppingBag, Utensils, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface DashboardStatsProps {
  stats: {
    totalUsers: number;
    totalOrders: number;
    totalRestaurants: number;
    totalRevenue: number;
    pendingOrders: number;
  };
  loading?: boolean;
}

export function DashboardStats({ stats, loading = false }: DashboardStatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
              <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded mt-2 animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const statItems = [
    { title: 'Total Users', value: stats.totalUsers, icon: Users, color: 'bg-blue-500' },
    { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'bg-green-500' },
    { title: 'Restaurants', value: stats.totalRestaurants, icon: Utensils, color: 'bg-orange-500' },
    { title: 'Revenue', value: `$${Number(stats.totalRevenue ?? 0).toFixed(2)}`, icon: DollarSign, color: 'bg-purple-500' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statItems.map((item) => (
        <Card key={item.title}>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-muted-foreground">{item.title}</p>
              <p className="mt-1 text-2xl font-bold">{item.value}</p>
            </div>
            <div className={`${item.color} rounded-md p-3 text-white`}>
              <item.icon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}