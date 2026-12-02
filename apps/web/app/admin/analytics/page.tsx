import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminApi } from '@/features/admin/lib/api';
import { AnalyticsClient } from '../../../features/admin/components/analytics/AnalyticsClient';
import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';

export default async function AdminAnalyticsPage() {
  // ✅ Role check BEFORE any fetch
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'ADMIN') redirect(getHomePathForRole(user.role));

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('better-auth.session_token');

  if (!sessionToken) {
    redirect('/auth/signin');
  }

  let analytics = null;
  let error = null;

  try {
    analytics = await adminApi.getAnalytics(sessionToken.value);
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to load analytics';
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Business insights and metrics</p>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return <AnalyticsClient analytics={analytics} />;
}