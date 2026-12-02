// web/app/orders/[id]/order-detail.tsx
'use client';

import { useEffect, useState } from 'react';
import { Order } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Clock, MapPin, CreditCard, Package, ArrowLeft, Truck, CheckCircle, Star } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

import { ordersApi } from '@/features/orders/lib/api';
import { ReviewList } from '@/features/reviews/components/review-list';
import { reviewsApi } from '@/features/reviews/lib/api';
import { ReviewForm } from '@/features/reviews/components/review-form';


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

interface OrderDetailProps {
  orderId: string;
}

export function OrderDetail({ orderId }: OrderDetailProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasReview, setHasReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const data = await ordersApi.getOne(orderId);
      setOrder(data);
      
      // Check if order already has a review
      if (data.status === 'DELIVERED') {
        const review = await reviewsApi.getReviewByOrder(orderId);
        setHasReview(!!review);
      }
    } catch (error) {
      toast.error('Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!order) return;
    try {
      await ordersApi.cancel(order.id);
      toast.success('Order cancelled');
      await loadOrder();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to cancel order');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 w-1/4 mb-8 rounded"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">Order not found</p>
        <Button asChild className="mt-4">
          <Link href="/orders">Back to Orders</Link>
        </Button>
      </div>
    );
  }

  const StatusIcon = statusIcons[order.status] || Package;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 flex-wrap">
        <Link href="/orders">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Order #{order.orderNumber}</h1>
      </div>

      {/* Status Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Badge className={`${statusColors[order.status]} text-lg px-4 py-2`}>
                <StatusIcon className="h-4 w-4 mr-2" />
                {order.status.replace('_', ' ')}
              </Badge>
              <div className="text-sm text-muted-foreground">
                {format(new Date(order.createdAt), 'MMM d, yyyy h:mm a')}
              </div>
            </div>
            {order.status === 'PENDING' && (
              <Button variant="destructive" onClick={handleCancel}>
                Cancel Order
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Order Progress */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <h3 className="font-semibold">Order Progress</h3>
            <div className="relative">
              <div className="flex justify-between">
                {['PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((status, index) => {
                  const statusIndex = ['PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].indexOf(order.status);
                  const isComplete = index <= statusIndex;
                  const isActive = order.status === status;
                  
                  return (
                    <div key={status} className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isComplete || isActive 
                          ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white' 
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                      } ${isActive ? 'ring-4 ring-orange-200 dark:ring-orange-900 animate-pulse' : ''}`}>
                        {index + 1}
                      </div>
                      <span className={`text-xs mt-2 text-center ${
                        isComplete || isActive ? 'text-primary font-medium' : 'text-muted-foreground'
                      }`}>
                        {status.replace('_', ' ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Order Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Items */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between py-2 border-b dark:border-gray-700 last:border-0">
                <div>
                  <span className="font-medium">{item.quantity}x</span>
                  <span className="ml-2">{item.itemName}</span>
                  {item.specialInstructions && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Note: {item.specialInstructions}
                    </p>
                  )}
                </div>
                <span className="font-medium">${item.price.toFixed(2)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>${order.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-orange-600">${order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span>Payment: {order.paymentMethod}</span>
                <Badge variant="outline">{order.paymentStatus}</Badge>
              </div>
              {order.deliveryAddress && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="truncate">{order.deliveryAddress.address}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Review Section - Only show if order is delivered and not cancelled */}
      {order.status === 'DELIVERED' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-400" />
              {hasReview ? 'Your Review' : 'Write a Review'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {hasReview ? (
              <div className="text-center py-4">
                <p className="text-muted-foreground">Thank you for your review!</p>
                <Button 
                  variant="outline" 
                  className="mt-2"
                  onClick={() => setShowReviewForm(!showReviewForm)}
                >
                  {showReviewForm ? 'Hide' : 'Edit Review'}
                </Button>
                {showReviewForm && (
                  <div className="mt-4">
                    <ReviewForm 
                      orderId={order.id} 
                      restaurantId={order.restaurantId}
                      onSuccess={() => {
                        setShowReviewForm(false);
                        loadOrder();
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <>
                <ReviewForm 
                  orderId={order.id} 
                  restaurantId={order.restaurantId}
                  onSuccess={() => {
                    setHasReview(true);
                    loadOrder();
                  }}
                />
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Restaurant Reviews */}
      <Card>
        <CardHeader>
          <CardTitle>Restaurant Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <ReviewList restaurantId={order.restaurantId} />
        </CardContent>
      </Card>
    </div>
  );
}