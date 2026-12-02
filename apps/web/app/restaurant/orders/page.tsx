import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { restaurantApi } from '@/features/restaurant-dashboard/lib/api';
import { OrdersClient } from '@/features/restaurant-dashboard/components/orders/orders-client';
import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';

export default async function RestaurantOrdersPage() {
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'RESTAURANT') redirect(getHomePathForRole(user.role));

  const cookieStore = await cookies();
  const token = cookieStore.get('better-auth.session_token')?.value;
  
  if (!token) redirect('/auth/signin');

  let orders = [];
  try {
    orders = await restaurantApi.getOrders(token);
  } catch (err) {
    console.error(err);
  }

  return (
    <div className="space-y-6">
      <OrdersClient initialOrders={orders} />
    </div>
  );
}