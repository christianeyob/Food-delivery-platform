import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DashboardStats } from '@/features/admin/components/dashboard/DashboardStats';
import { DashboardClient } from '@/features/admin/components/dashboard/DashboardClient';
import { DashboardRecentOrders } from '@/features/admin/components/dashboard/DashboardRecentOrders';
import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';
import { adminApi } from '@/features/admin/lib/api';

export default async function AdminDashboardPage() {
  // ✅ Role check BEFORE any data fetch
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'ADMIN') redirect(getHomePathForRole(user.role));

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('better-auth.session_token');
  if (!sessionToken) redirect('/auth/signin');

  let stats = null;
  let error = null;

  try {
    stats = await adminApi.getDashboard(sessionToken.value);
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to load dashboard';
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <DashboardStats
          loading={true}
          stats={{
            totalUsers: 0,
            totalOrders: 0,
            totalRestaurants: 0,
            totalRevenue: 0,
            pendingOrders: 0,
          }}
        />
      </div>
    );
  }

  const handleRefresh = async () => {
    'use server';
    redirect('/admin');
  };

  return (
    <DashboardClient onRefresh={handleRefresh}>
      <DashboardStats stats={stats} />
      <DashboardRecentOrders orders={stats.recentOrders} />
    </DashboardClient>
  );
}