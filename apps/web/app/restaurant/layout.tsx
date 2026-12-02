// app/restaurant/layout.tsx
import { getServerUser } from '@/lib/server';
import { redirect } from 'next/navigation';
import { getHomePathForRole } from '@/lib/role-redirect';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { SiteHeader } from '../../features/restaurant-dashboard/components/site-header';
import { RestaurantAuthGuard } from '../../features/restaurant-dashboard/components/restaurant-auth-guard';
import { AppSidebar } from '@/features/restaurant-dashboard/components/resturent-dashboard-sidebar';

export default async function RestaurantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ✅ Server check — runs BEFORE any HTML is emitted
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'RESTAURANT') redirect(getHomePathForRole(user.role));

  return (
    <RestaurantAuthGuard>
      <SidebarProvider>
        <AppSidebar />
        <div className="flex flex-1 flex-col overflow-hidden rounded-lg m-2">
          <SidebarInset>
            <SiteHeader />
            <main className="flex-1 p-4 md:p-6">{children}</main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </RestaurantAuthGuard>
  );
}