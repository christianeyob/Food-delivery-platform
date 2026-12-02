'use client';

import { useState, useTransition } from 'react';
import { updateOrderStatusAction } from '@/features/restaurant-dashboard/lib/actions';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const statusOptions = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function OrdersClient({ initialOrders }: { initialOrders: any[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [isPending, startTransition] = useTransition();

  const handleStatusChange = async (id: string, status: string) => {
    startTransition(async () => {
      try {
        await updateOrderStatusAction(id, status);
        toast.success('Order status updated');
        // Update local state instantly
        setOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        toast.error('Failed to update status');
      }
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Incoming Orders</h1>
      <div className="rounded-md border bg-card">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-muted/50">
                <td className="px-4 py-3 font-medium">{order.orderNumber}</td>
                <td className="px-4 py-3">{order.user?.name || order.user?.email}</td>
                <td className="px-4 py-3">{order.items?.length || 0} items</td>
                <td className="px-4 py-3">${order.total.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <Badge>{order.status}</Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <select 
                    className="border rounded p-1 text-sm bg-transparent"
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    disabled={isPending}
                  >
                    {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}