import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { restaurantApi } from '@/features/restaurant-dashboard/lib/api';
import { RestaurantSettings } from '@/features/restaurant-dashboard/components/restaurant-settings';
import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';

export default async function RestaurantSettingsPage() {
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'RESTAURANT') redirect(getHomePathForRole(user.role));

  const cookieStore = await cookies();
  const token = cookieStore.get('better-auth.session_token')?.value;
  
  if (!token) redirect('/auth/signin');

  let restaurant = null;
  try {
    restaurant = await restaurantApi.getMyRestaurant(token);
  } catch (err) {
    console.error(err);
  }

  return (
    <div className="p-6">
      <RestaurantSettings initialData={restaurant} />
    </div>
  );
}