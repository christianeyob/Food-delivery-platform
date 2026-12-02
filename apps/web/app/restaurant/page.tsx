import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { restaurantApi } from '@/features/restaurant-dashboard/lib/api';
import { DashboardClient } from '../../features/restaurant-dashboard/components/DashboardClient';
import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';

export default async function RestaurantDashboardPage() {
  // ✅ Role check BEFORE any data fetch
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'RESTAURANT') redirect(getHomePathForRole(user.role));

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('better-auth.session_token');
  if (!sessionToken) redirect('/auth/signin');

  let data = null;
  let error = null;

  try {
    data = await restaurantApi.getDashboard(sessionToken.value);
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to load dashboard';
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Restaurant overview</p>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return <DashboardClient data={data} />;
}