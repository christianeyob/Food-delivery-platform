// app/admin/components/dashboard/DashboardQuickActions.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { 
  PlusCircle, 
  Users, 
  ShoppingBag, 
  Utensils,
  BarChart3,
  Settings,
  Truck,
  Bell
} from "lucide-react";

export function DashboardQuickActions() {
  const actions = [
    { 
      title: 'Add Restaurant', 
      icon: PlusCircle, 
      href: '/admin/restaurants/new',
      color: 'bg-orange-500',
      description: 'Add a new restaurant'
    },
    { 
      title: 'Manage Users', 
      icon: Users, 
      href: '/admin/users',
      color: 'bg-blue-500',
      description: 'View and manage users'
    },
    { 
      title: 'View Orders', 
      icon: ShoppingBag, 
      href: '/admin/orders',
      color: 'bg-green-500',
      description: 'Manage all orders'
    },
    { 
      title: 'Analytics', 
      icon: BarChart3, 
      href: '/admin/analytics',
      color: 'bg-purple-500',
      description: 'View business metrics'
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.title} href={action.href}>
                <Button 
                  variant="outline" 
                  className="w-full h-24 flex flex-col items-center justify-center gap-2 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all hover:scale-105"
                >
                  <div className={`${action.color} p-2.5 rounded-lg text-white`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-medium">{action.title}</span>
                  <span className="text-xs text-muted-foreground">{action.description}</span>
                </Button>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}