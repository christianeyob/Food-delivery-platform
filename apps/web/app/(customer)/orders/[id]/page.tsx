// web/app/orders/[id]/page.tsx
import { getServerUser } from '@/lib/server';
import { redirect } from 'next/navigation';
import { OrderDetail } from '../../../../features/orders/components/order-detail';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getServerUser();
  
  if (!user) {
    redirect('/auth/signin');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="container mx-auto px-6">
        <OrderDetail orderId={id} />
      </div>
    </div>
  );
}