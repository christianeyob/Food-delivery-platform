// components/app-sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Utensils,
  Users,
  BarChart3,
  Settings,
  Store,
  Shield,
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import { NavUser } from './nav-user';
import { useAuth } from '@/features/auth/provider';

// ============================================
// NAV CONFIGS PER PANEL
// ============================================

const ADMIN_NAV = [
  {
    title: 'Overview',
    items: [{ title: 'Dashboard', url: '/admin', icon: LayoutDashboard }],
  },
  {
    title: 'Management',
    items: [
      { title: 'Users', url: '/admin/users', icon: Users },
      { title: 'Orders', url: '/admin/orders', icon: ShoppingBag },
      { title: 'Restaurants', url: '/admin/restaurants', icon: Utensils },
    ],
  },
  {
    title: 'System',
    items: [
      { title: 'Analytics', url: '/admin/analytics', icon: BarChart3 },
      { title: 'Settings', url: '/admin/settings', icon: Settings },
    ],
  },
];

const RESTAURANT_NAV = [
  {
    title: 'Overview',
    items: [{ title: 'Dashboard', url: '/restaurant', icon: LayoutDashboard }],
  },
  {
    title: 'Operations',
    items: [
      { title: 'Orders', url: '/restaurant/orders', icon: ShoppingBag },
      { title: 'Menu', url: '/restaurant/menu', icon: Utensils },
    ],
  },
  {
    title: 'Business',
    items: [
      { title: 'Analytics', url: '/restaurant/analytics', icon: BarChart3 },
      { title: 'Settings', url: '/restaurant/settings', icon: Settings },
    ],
  },
];

// ============================================
// PANEL RESOLVER
// ============================================

interface PanelInfo {
  name: string;
  subtitle: string;
  icon: React.ElementType;
  basePath: string;
  navGroups: typeof ADMIN_NAV;
}

function getPanelInfo(pathname: string): PanelInfo | null {
  if (pathname.startsWith('/admin')) {
    return {
      name: 'FoodDash',
      subtitle: 'Admin Panel',
      icon: Shield,
      basePath: '/admin',
      navGroups: ADMIN_NAV,
    };
  }

  if (pathname.startsWith('/restaurant')) {
    return {
      name: 'My Restaurant',
      subtitle: 'Restaurant Panel',
      icon: Store,
      basePath: '/restaurant',
      navGroups: RESTAURANT_NAV,
    };
  }

  return null;
}

// ============================================
// SIDEBAR
// ============================================

export function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { user } = useAuth();

  const panel = getPanelInfo(pathname);

  if (!panel || !user) return null;

  const PanelIcon = panel.icon;

  return (
    <Sidebar collapsible="icon" {...props}>
      {/* Header */}
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href={panel.basePath}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-red-500 text-white">
                  <PanelIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{panel.name}</span>
                  <span className="truncate text-xs">{panel.subtitle}</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Content */}
      <SidebarContent>
        {panel.navGroups.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.url ||
                    (item.url !== panel.basePath &&
                      pathname.startsWith(`${item.url}/`));

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        tooltip={item.title}
                      >
                        <Link href={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}