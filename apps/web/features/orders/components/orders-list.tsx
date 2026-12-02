// web/app/orders/orders-list.tsx
'use client';

import { useEffect, useState } from 'react';

import { Order } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Clock, Package, MapPin, CreditCard, ChevronRight, Truck, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useAuth } from '@/features/auth/provider';
import { ordersApi } from '../lib/api';

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-500',
  CONFIRMED: 'bg-blue-500',
  PREPARING: 'bg-purple-500',
  READY: 'bg-indigo-500',
  OUT_FOR_DELIVERY: 'bg-orange-500',
  DELIVERED: 'bg-green-500',
  CANCELLED: 'bg-red-500',
};

const statusIcons: Record<string, any> = {
  PENDING: Clock,
  CONFIRMED: CheckCircle,
  PREPARING: Package,
  READY: Package,
  OUT_FOR_DELIVERY: Truck,
  DELIVERED: CheckCircle,
  CANCELLED: Package,
};

export function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    // Only load orders if user is authenticated
    if (user) {
      loadOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await ordersApi.getAll();
      setOrders(data || []);
    } catch (error) {
      console.error('Failed to load orders:', error);
      // Don't show error toast for 401 - just show empty state
      if (error instanceof Error && !error.message.includes('401')) {
        toast.error('Failed to load orders');
      }
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (orderId: string) => {
    try {
      await ordersApi.cancel(orderId);
      toast.success('Order cancelled successfully');
      await loadOrders();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to cancel order');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">Please login to view your orders</p>
          <Button asChild className="mt-4 bg-gradient-to-r from-orange-500 to-red-500">
            <Link href="/auth/signin">Login</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">No orders yet</p>
          <Button asChild className="bg-gradient-to-r from-orange-500 to-red-500">
            <Link href="/restaurants">Browse Restaurants</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const StatusIcon = statusIcons[order.status] || Package;
        
        return (
          <Card key={order.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-semibold text-lg">
                      Order #{order.orderNumber}
                    </h3>
                    <Badge className={statusColors[order.status] || 'bg-gray-500'}>
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {order.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {format(new Date(order.createdAt), 'MMM d, yyyy h:mm a')}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {order.restaurant?.name || 'Restaurant'}
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      {order.paymentMethod || 'N/A'} - {order.paymentStatus || 'N/A'}
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {order.items?.slice(0, 3).map((item) => (
                      <Badge key={item.id} variant="outline" className="text-xs">
                        {item.quantity}x {item.itemName}
                      </Badge>
                    ))}
                    {order.items?.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{order.items.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="text-right min-w-[120px]">
                  <div className="text-lg font-bold text-orange-600">
                    ${order.total?.toFixed(2) || '0.00'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {order.items?.length || 0} items
                  </div>
                  <div className="flex gap-2 mt-2 justify-end">
                    {order.status === 'PENDING' && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleCancel(order.id)}
                      >
                        Cancel
                      </Button>
                    )}
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/orders/${order.id}`}>
                        View <ChevronRight className="h-3 w-3 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}