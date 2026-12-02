// import { cookies } from 'next/headers';
// import { redirect } from 'next/navigation';
// import { adminApi } from '@/features/admin/lib/api';
// import { RestaurantsClient } from '@/features/admin/components/restaurants/RestaurantsClient';
// import { AdminRestaurant } from '@/features/admin/types';
// import { getServerUser } from '@/lib/server';
// import { getHomePathForRole } from '@/lib/role-redirect';

// export default async function AdminRestaurantsPage() {
//   const user = await getServerUser();
//   if (!user) redirect('/auth/signin');
//   if (user.role !== 'ADMIN') redirect(getHomePathForRole(user.role));

//   const cookieStore = await cookies();
//   const sessionToken = cookieStore.get('better-auth.session_token');
//   if (!sessionToken) redirect('/auth/signin');

//   let restaurants: AdminRestaurant[] = [];
//   let error: string | null = null;

//   try {
//     restaurants = await adminApi.getAdminRestaurants(sessionToken.value);
//   } catch (err) {
//     error = err instanceof Error ? err.message : 'Failed to load restaurants';
//   }

//   if (error) {
//     return <div className="text-red-500 p-4">{error}</div>;
//   }

//   return <RestaurantsClient initialRestaurants={restaurants} />;
// }
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminApi } from '@/features/admin/lib/api';
import { RestaurantsClient } from '../../../features/admin/components/restaurants/RestaurantsClient';
import { Restaurant } from '../../../features/admin/components/restaurants/types';
import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';

export default async function AdminRestaurantsPage() {
  // ✅ Role check BEFORE any fetch
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'ADMIN') redirect(getHomePathForRole(user.role));

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('better-auth.session_token');

  if (!sessionToken) {
    redirect('/auth/signin');
  }

  let restaurants: Restaurant[] = [];
  let error: string | null = null;

  try {
    restaurants = await adminApi.getAdminRestaurants(sessionToken.value);
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to load restaurants';
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Restaurants</h1>
          <p className="text-muted-foreground">Manage all restaurants</p>
        </div>
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return <RestaurantsClient initialRestaurants={restaurants} />;
}