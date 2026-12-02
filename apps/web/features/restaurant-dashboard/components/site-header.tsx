// components/site-header.tsx
'use client';

import { usePathname } from 'next/navigation';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';

const pageTitles: Record<string, string> = {
  // Admin
  '/admin': 'Dashboard',
  '/admin/users': 'Users',
  '/admin/orders': 'Orders',
  '/admin/restaurants': 'Restaurants',
  '/admin/analytics': 'Analytics',
  '/admin/settings': 'Settings',
  // Restaurant
  '/restaurant': 'Dashboard',
  '/restaurant/orders': 'Orders',
  '/restaurant/menu': 'Menu',
  '/restaurant/analytics': 'Analytics',
  '/restaurant/settings': 'Settings',
};

export function SiteHeader() {
  const pathname = usePathname();
  const title = pageTitles[pathname] || 'Dashboard';

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4 transition-[width,height] ease-linear">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />

      <div className="flex-1">
        <h1 className="text-sm font-medium">{title}</h1>
      </div>
    </header>
  );
}