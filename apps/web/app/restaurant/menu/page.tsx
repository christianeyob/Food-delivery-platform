import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { restaurantApi } from '@/features/restaurant-dashboard/lib/api';

import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';
import { MenuClient } from '@/features/restaurant-dashboard/components/menu/menu-client';

export default async function RestaurantMenuPage() {
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'RESTAURANT') redirect(getHomePathForRole(user.role));

  const cookieStore = await cookies();
  const token = cookieStore.get('better-auth.session_token')?.value;
  
  if (!token) redirect('/auth/signin');

  let items = [];
  try {
    items = await restaurantApi.getMenu(token);
  } catch (err) {
    console.error(err);
  }

  return (
    <div className="space-y-6">
      <MenuClient initialItems={items} />
    </div>
  );
}