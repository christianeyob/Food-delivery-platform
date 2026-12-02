// web/app/restaurants/[id]/page.tsx
import { getRestaurantById } from '@/lib/server';
import MenuItemCard from '@/components/menu-item-card';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Clock, Star, MapPin, Phone, ArrowLeft, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ReviewList } from '@/features/reviews/components/review-list';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function RestaurantDetail({ params }: PageProps) {
  const { id } = await params;
  
  console.log('🔍 RestaurantDetail - ID from params:', id);
  
  if (!id) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-4xl font-bold mb-4">No Restaurant ID Provided</h1>
          <p className="text-muted-foreground mb-8">
            The URL is missing a restaurant ID.
          </p>
          <Link href="/restaurants">
            <Button className="bg-gradient-to-r from-orange-500 to-red-500">
              Browse All Restaurants
            </Button>
          </Link>
        </div>
      </div>
    );
  }
  
  const restaurant = await getRestaurantById(id);
  
  console.log('🔍 RestaurantDetail - Restaurant found:', !!restaurant);
  
  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white dark:from-gray-900 dark:to-gray-800 py-12">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-4xl font-bold mb-4">Restaurant Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The restaurant you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link href="/restaurants">
            <Button className="bg-gradient-to-r from-orange-500 to-red-500">
              Browse All Restaurants
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Group menu items by category
  const menuByCategory = restaurant.menuItems?.reduce((acc, item) => {
    const category = item.category || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {} as Record<string, typeof restaurant.menuItems>) || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Back Button */}
      <div className="container mx-auto px-6 pt-4">
        <Link href="/restaurants">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Restaurants
          </Button>
        </Link>
      </div>

      {/* Restaurant Hero */}
      <div className="relative h-[400px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500">
          {restaurant.bannerImage && (
            <Image
              src={restaurant.bannerImage}
              alt={restaurant.name}
              fill
              className="object-cover opacity-80"
              priority
            />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        <div className="relative z-10 container mx-auto px-6 h-full flex items-end pb-16">
          <div className="text-white max-w-4xl">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 drop-shadow-2xl">
              {restaurant.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xl mb-6">
              <div className="flex items-center gap-2 glass rounded-full px-4 py-2">
                <Star className="h-5 w-5 fill-yellow-400 stroke-yellow-400" />
                <span>{restaurant.rating ? restaurant.rating.toFixed(1) : 'New'}</span>
              </div>
              <div className="flex items-center gap-2 glass rounded-full px-4 py-2">
                <Clock className="h-5 w-5" />
                <span>{restaurant.deliveryTime}</span>
              </div>
              {restaurant.deliveryFee > 0 && (
                <div className="flex items-center gap-2 glass rounded-full px-4 py-2">
                  <span>$</span>
                  <span>Delivery ${restaurant.deliveryFee.toFixed(2)}</span>
                </div>
              )}
            </div>
            <p className="text-xl drop-shadow-lg max-w-2xl leading-relaxed">
              {restaurant.description}
            </p>
            <div className="flex gap-2 mt-4 flex-wrap">
              {restaurant.cuisine?.map((c) => (
                <Badge key={c} className="glass text-white border-white/20 text-sm px-4 py-1.5">
                  {c}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Restaurant Info Bar */}
      {(restaurant.address || restaurant.phone) && (
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b shadow-sm">
          <div className="container mx-auto px-6 py-4 flex flex-wrap gap-6 text-sm text-muted-foreground">
            {restaurant.address && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{restaurant.address}</span>
              </div>
            )}
            {restaurant.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <a href={`tel:${restaurant.phone}`} className="hover:text-primary">
                  {restaurant.phone}
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Menu Section */}
      <div className="container mx-auto px-6 py-12" id="menu">
        <h2 className="text-3xl font-bold mb-8 gradient-text">Menu</h2>
        
        {Object.keys(menuByCategory).length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              No menu items available for this restaurant.
            </p>
          </div>
        ) : (
          Object.entries(menuByCategory).map(([category, items]) => (
            <div key={category} className="mb-12">
              <h3 className="text-2xl font-semibold mb-6 text-primary border-b pb-2">
                {category}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((item) => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* ✅ Reviews Section */}
      <div className="container mx-auto px-6 py-12 border-t" id="reviews">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-2">
              <MessageCircle className="h-7 w-7 text-orange-500" />
              Reviews
            </h2>
            <p className="text-muted-foreground mt-1">
              What people are saying about {restaurant.name}
            </p>
          </div>
        </div>
        <ReviewList restaurantId={restaurant.id} />
      </div>
    </div>
  );
}