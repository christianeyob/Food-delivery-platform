// web/app/cart/page.tsx
'use client';

import { useEffect } from 'react';
import { useCartStore } from '@/features/cart/store/cart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/provider';
import { 
  Trash2, Plus, Minus, ShoppingBag, ArrowLeft, 
  CreditCard, Truck, Clock, Shield 
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { useRequireAuth } from '@/features/auth/hooks/use-require-auth';
import { ordersApi } from '@/features/orders/lib/api';

 
export default function CartPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { cart, isLoading, loadCart, updateItem, removeItem, clearCart } = useCartStore();
  const { ready } = useRequireAuth();
  if (!ready) return null; // redirect in flight

  useEffect(() => {
    if (!user) {
      router.push('/auth/signin');
      return;
    }
    loadCart();
  }, [user]);

  const handleCheckout = async () => {
    if (!cart || cart.items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    try {
      const restaurantId = cart.items[0]?.menuItem?.restaurantId;
      if (!restaurantId) {
        toast.error('Invalid cart items');
        return;
      }

      const order = await ordersApi.create({
        restaurantId,
        items: cart.items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions || undefined,
        })),
        paymentMethod: 'card',
      });

      toast.success('Order placed successfully! 🎉', {
        duration: 4000,
        icon: '🎉',
      });
      await clearCart();
      router.push(`/orders/${order.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to place order');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12">
        <div className="container mx-auto px-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 w-1/4 rounded-lg"></div>
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12">
        <div className="container mx-auto px-6">
          <motion.div 
            className="max-w-md mx-auto text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 bg-orange-200/30 dark:bg-orange-900/20 rounded-full blur-3xl" />
              </div>
              <ShoppingBag className="h-32 w-32 mx-auto text-orange-300 dark:text-orange-700 relative z-10 animate-float" />
            </div>
            <h1 className="text-4xl font-bold mt-8 mb-4">Your Cart is Empty</h1>
            <p className="text-muted-foreground mb-8 text-lg">
              Looks like you haven't added any items yet.
              <br />
              Browse restaurants and find your favorites!
            </p>
            <Link href="/restaurants">
              <Button size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/25">
                Browse Restaurants
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12">
      <div className="container mx-auto px-6">
        <motion.div 
          className="flex items-center justify-between mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-4">
            <Link href="/restaurants">
              <Button variant="ghost" size="sm" className="hover:bg-orange-100 dark:hover:bg-orange-900/20">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <h1 className="text-3xl font-bold">
              Your <span className="gradient-text">Cart</span>
            </h1>
          </div>
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={clearCart}
            className="hover:scale-105 transition-transform"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear Cart
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cart.items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden hover:shadow-xl transition-shadow bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-0">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {item.menuItem.image && (
                          <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden">
                            <Image
                              src={item.menuItem.image}
                              alt={item.menuItem.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{item.menuItem.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            ${item.menuItem.price.toFixed(2)} each
                          </p>
                          {item.specialInstructions && (
                            <p className="text-xs text-muted-foreground mt-1 italic">
                              Note: {item.specialInstructions}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full hover:bg-orange-100 dark:hover:bg-orange-900/20"
                            onClick={() => updateItem(item.id, Math.max(1, item.quantity - 1))}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center font-bold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8 rounded-full hover:bg-orange-100 dark:hover:bg-orange-900/20"
                            onClick={() => updateItem(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card className="sticky top-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-2 border-b dark:border-gray-700">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">${cart.summary.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b dark:border-gray-700">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Truck className="h-4 w-4" />
                        Delivery Fee
                      </span>
                      <span className="font-medium">${cart.summary.deliveryFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b dark:border-gray-700">
                      <span className="text-muted-foreground">Tax</span>
                      <span className="font-medium">${cart.summary.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-4">
                      <span className="text-lg font-bold">Total</span>
                      <span className="text-2xl font-bold gradient-text">
                        ${cart.summary.total.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4 text-sm">
                    <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
                      <Clock className="h-4 w-4" />
                      <span>Estimated delivery: 25-35 min</span>
                    </div>
                    <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 mt-1">
                      <Shield className="h-4 w-4" />
                      <span>Secure payment guaranteed</span>
                    </div>
                  </div>

                  <Button
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-lg py-6 shadow-lg shadow-orange-500/25"
                    size="lg"
                    onClick={handleCheckout}
                  >
                    Place Order
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    By placing your order, you agree to our Terms of Service
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}