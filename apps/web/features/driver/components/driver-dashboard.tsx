/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import {  useTransition } from 'react';
import { acceptOrderAction, toggleDriverStatusAction } from '@/features/driver/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Power, MapPin } from 'lucide-react';

export function DriverDashboard({ availableOrders, isActive }: { availableOrders: any[], isActive: boolean }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      try {
        await toggleDriverStatusAction();
        toast.success(isActive ? 'You are now Offline' : 'You are now Online');
      } catch { toast.error('Failed to toggle status'); }
    });
  };

  const handleAccept = (id: string) => {
    startTransition(async () => {
      try {
        await acceptOrderAction(id);
        toast.success('Order accepted! Check "My Deliveries"');
      } catch { toast.error('Failed to accept order'); }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Driver Dashboard</h1>
          <p className="text-muted-foreground">Manage your availability and deliveries.</p>
        </div>
        <Button
          onClick={handleToggle}
          disabled={isPending}
          variant={isActive ? 'destructive' : 'default'}
          className={!isActive ? 'bg-green-600 hover:bg-green-700' : ''}
        >
          <Power className="h-4 w-4 mr-2" />
          {isActive ? 'Go Offline' : 'Go Online'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {!isActive ? (
            <p className="text-center text-muted-foreground py-8">Go online to see available orders.</p>
          ) : availableOrders.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No orders available right now. Waiting...</p>
          ) : (
            <div className="space-y-4">
              {availableOrders.map((order) => (
                <div key={order.id} className="flex justify-between items-center p-4 border rounded-lg bg-card">
                  <div>
                    <p className="font-bold">{order.orderNumber}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-4 w-4" /> {order.restaurant.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="mb-2">${order.deliveryFee.toFixed(2)} fee</Badge>
                    <Button size="sm" onClick={() => handleAccept(order.id)} disabled={isPending}>Accept</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}