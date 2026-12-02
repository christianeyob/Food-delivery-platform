'use client';
import { useTransition } from 'react';
import { updateDeliveryStatusAction } from '@/features/driver/lib/actions';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function DeliveryStatusActions({ orderId, currentStatus }: { orderId: string, currentStatus: string }) {
  const [isPending, startTransition] = useTransition();

  const updateStatus = (status: string) => {
    startTransition(async () => {
      try {
        await updateDeliveryStatusAction(orderId, status);
        toast.success(`Marked as ${status}`);
      } catch { toast.error('Failed to update'); }
    });
  };

  if (currentStatus === 'DELIVERED') return <p className="text-green-600 font-bold">✅ Delivered</p>;

  return (
    <Button onClick={() => updateStatus('DELIVERED')} disabled={isPending} className="w-full">
      Mark as Delivered
    </Button>
  );
}