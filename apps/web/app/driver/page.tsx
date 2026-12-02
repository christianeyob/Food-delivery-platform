import { cookies } from 'next/headers';
import { driverApi } from '@/features/driver/lib/api';
import { DriverDashboard } from '@/features/driver/components/driver-dashboard';
import { getServerUser } from '@/lib/server';

export default async function DriverPage() {
  const user = await getServerUser();
  const cookieStore = await cookies();
  const token = cookieStore.get('better-auth.session_token')?.value;
  
  let orders = [];
  if (token && user?.isActive) {
    try { orders = await driverApi.getAvailableOrders(token); } catch { /* empty */ }
  }

  return <DriverDashboard availableOrders={orders} isActive={user?.isActive ?? false} />;
}