// app/admin/layout.tsx
import { getServerUser } from '@/lib/server';
import { redirect } from 'next/navigation';
import { getHomePathForRole } from '@/lib/role-redirect';
import { AppSidebar } from '@/components/app-sidebar';
import { SiteHeader } from '@/components/site-header';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { AdminAuthGuard } from '@/features/admin/components/admin-auth-guard';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ✅ Server check — runs BEFORE any HTML is emitted
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'ADMIN') redirect(getHomePathForRole(user.role));

  return (
    <AdminAuthGuard>
      <SidebarProvider>
        <AppSidebar />
        <div className="flex flex-1 flex-col overflow-hidden rounded-lg m-2">
          <SidebarInset>
            <SiteHeader />
            <main className="flex-1 p-4 md:p-6">{children}</main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </AdminAuthGuard>
  );
}