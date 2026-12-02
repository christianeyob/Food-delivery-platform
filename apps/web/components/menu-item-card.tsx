// web/components/menu-item-card.tsx
'use client';

import { useState } from 'react';
import { MenuItem } from '@/types/restaurant';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { ShoppingCart, Plus, Minus, Star, Check } from 'lucide-react';
import { useCartStore } from '@/features/cart/store/cart';
import { useAuth } from '@/features/auth/provider';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

interface MenuItemCardProps {
  item: MenuItem;
}

export default function MenuItemCard({ item }: MenuItemCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [showAdded, setShowAdded] = useState(false);
  const { addItem } = useCartStore();
  
  const { user } = useAuth();
  const router = useRouter();

  const handleAddToCart = async () => {
    // ✅ Check if user is logged in first
    if (!user) {
      toast.error('Please sign in to add items to your cart');
      router.push('/auth/signin');
      return;
    }

    if (!item.isAvailable) {
      toast.error('This item is currently unavailable');
      return;
    }

    setIsAdding(true);
    try {
      await addItem(item.id, quantity);
      setShowAdded(true);
      toast.success(`Added ${quantity} x ${item.name} to cart`, {
        icon: '🛒',
        duration: 2000,
      });
      
      setTimeout(() => setShowAdded(false), 2000);
      setQuantity(1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add to cart');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 duration-300 ${!item.isAvailable && 'opacity-60'}`}>
        <div className="relative h-48">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-orange-100 to-amber-100 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center">
              <span className="text-5xl">🍽️</span>
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1.5">
            {item.isPopular && (
              <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0 shadow-lg">
                <Star className="h-3 w-3 fill-current mr-1" />
                Popular
              </Badge>
            )}
            {item.isVegetarian && (
              <Badge className="bg-gradient-to-r from-green-400 to-emerald-500 text-white border-0 shadow-lg">
                🌱 Vegetarian
              </Badge>
            )}
          </div>

          {!item.isAvailable && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
              <Badge variant="destructive" className="text-lg px-6 py-3 shadow-xl">
                Unavailable
              </Badge>
            </div>
          )}

          {/* Added Animation */}
          <AnimatePresence>
            {showAdded && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="absolute inset-0 bg-green-500/80 backdrop-blur-sm flex items-center justify-center"
              >
                <div className="bg-white rounded-full p-4 shadow-2xl">
                  <Check className="h-12 w-12 text-green-500" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg line-clamp-1">{item.name}</h3>
            <motion.span 
              className="text-lg font-bold text-primary"
              whileHover={{ scale: 1.1 }}
            >
              ${item.price.toFixed(2)}
            </motion.span>
          </div>
          
          {item.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
          )}
          
          <div className="flex gap-2 mt-3 flex-wrap">
            {item.preparationTime && (
              <Badge variant="outline" className="text-xs">
                ⏱ {item.preparationTime}min
              </Badge>
            )}
            {item.spicyLevel && item.spicyLevel > 0 && (
              <Badge variant="outline" className="text-xs">
                🌶️ {'🌶️'.repeat(Math.min(item.spicyLevel, 3))}
              </Badge>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 flex gap-2">
          {item.isAvailable && (
            <>
              <motion.div 
                className="flex items-center gap-1 border-2 rounded-lg overflow-hidden"
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-none hover:bg-orange-50 dark:hover:bg-orange-900/20"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={isAdding}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-none hover:bg-orange-50 dark:hover:bg-orange-900/20"
                  onClick={() => setQuantity(Math.min(10, quantity + 1))}
                  disabled={isAdding}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </motion.div>
              
              <motion.div className="flex-1" whileTap={{ scale: 0.95 }}>
                <Button
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/25"
                  onClick={handleAddToCart}
                  disabled={isAdding || !item.isAvailable}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  {isAdding ? 'Adding...' : 'Add to Cart'}
                </Button>
              </motion.div>
            </>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}