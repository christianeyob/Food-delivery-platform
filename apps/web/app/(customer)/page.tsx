// web/app/(customer)/page.tsx
import { getServerUser } from '@/lib/server';
import { getRestaurants } from '@/lib/server';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Star, Clock, Truck, Utensils, Sparkles } from 'lucide-react';
import RestaurantCard from '@/components/restaurant-card';
import { getCuisineEmoji } from '@/lib/server';

export default async function HomePage() {
  const user = await getServerUser();
  const restaurants = await getRestaurants();

  const features = [
    {
      icon: <Truck className="h-8 w-8" />,
      title: 'Fast Delivery',
      description: 'Get your food delivered in 30 minutes or less'
    },
    {
      icon: <Utensils className="h-8 w-8" />,
      title: 'Top Restaurants',
      description: 'Curated selection of the best local restaurants'
    },
    {
      icon: <Star className="h-8 w-8" />,
      title: 'Quality Food',
      description: 'Fresh ingredients and delicious meals every time'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-20 lg:py-32">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-orange-300 rounded-full mix-blend-multiply filter blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-300 rounded-full mix-blend-multiply filter blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-orange-100 dark:bg-orange-900/30 px-4 py-2 rounded-full mb-6">
                <Sparkles className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                  🚀 Premium Food Delivery
                </span>
              </div>

              <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
                <span className="gradient-text">Delicious Food</span>
                <br />
                <span className="text-foreground">Delivered to Your Door</span>
              </h1>

              <p className="text-xl text-muted-foreground mb-8 max-w-lg">
                Discover amazing restaurants, order your favorite dishes, and enjoy fast delivery right to your doorstep.
              </p>

              <div className="flex flex-wrap gap-4">
                {user ? (
                  <Link href="/restaurants">
                    <Button size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/25">
                      Browse Restaurants
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link href="/auth/signup">
                      <Button size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/25">
                        Get Started
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                    <Link href="/auth/signin">
                      <Button size="lg" variant="outline">
                        Sign In
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              <div className="flex gap-8 mt-12">
                <div>
                  <div className="text-3xl font-bold gradient-text">50+</div>
                  <div className="text-sm text-muted-foreground">Restaurants</div>
                </div>
                <div>
                  <div className="text-3xl font-bold gradient-text">200+</div>
                  <div className="text-sm text-muted-foreground">Menu Items</div>
                </div>
                <div>
                  <div className="text-3xl font-bold gradient-text">4.8★</div>
                  <div className="text-sm text-muted-foreground">Avg Rating</div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop"
                  alt="Delicious Food"
                  width={600}
                  height={450}
                  className="w-full h-[400px] object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                
                <div className="absolute bottom-6 left-6 right-6 glass rounded-xl p-4 flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-sm font-bold">
                        {String.fromCharCode(65 + i)}
                      </div>
                    ))}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">1,200+ Orders Today</p>
                    <p className="text-xs text-white/70">Join the food lovers community</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-900/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">
              Why Choose <span className="gradient-text">FoodDash</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We make food delivery easy, fast, and delicious
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-8 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-800/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Restaurants Preview */}
      <section className="py-20 bg-gradient-to-br from-orange-50/50 via-amber-50/30 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-4xl font-bold mb-2">
                Popular <span className="gradient-text">Restaurants</span>
              </h2>
              <p className="text-muted-foreground">
                Discover the most loved restaurants in your area
              </p>
            </div>
            <Link href="/restaurants">
              <Button variant="outline" className="group">
                View All
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {restaurants.slice(0, 4).map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={{
                  id: restaurant.id,
                  name: restaurant.name,
                  rating: restaurant.rating,
                  time: restaurant.deliveryTime,
                  description: restaurant.description || 'Delicious food',
                  cuisines: restaurant.cuisine,
                  emoji: getCuisineEmoji(restaurant.cuisine?.[0] || ''),
                  image: restaurant.image || undefined,
                  reviewCount: restaurant._count?.reviews || 0,
                }}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}