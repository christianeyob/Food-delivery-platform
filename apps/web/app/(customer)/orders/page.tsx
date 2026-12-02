import { getServerUser } from '@/lib/server';
import { redirect } from 'next/navigation';
import { getHomePathForRole } from '@/lib/role-redirect';
import { OrdersList } from '@/features/orders/components/orders-list';

export default async function OrdersPage() {
  const user = await getServerUser();

  if (!user) redirect('/auth/signin');
  if (user.role !== 'CUSTOMER') redirect(getHomePathForRole(user.role));

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="container mx-auto px-6">
        <h1 className="text-3xl font-bold mb-8">My Orders</h1>
        <OrdersList />
      </div>
    </div>
  );
}