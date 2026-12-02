// app/restaurants/page.tsx
import { getRestaurants, getCuisineEmoji } from '@/lib/server';
import RestaurantCard from '@/components/restaurant-card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default async function RestaurantsPage() {
  // Fetch directly in server component
  const restaurants = await getRestaurants();

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent mb-6">
            Restaurants Near You
          </h1>
          <p className="text-xl text-muted-foreground mb-12">
            Discover amazing food from {restaurants.length} local restaurants
          </p>
          
          {/* Search form - submits to server */}
          <form action="/restaurants/search" className="max-w-2xl mx-auto mb-12">
            <div className="relative">
              <Input 
                name="q"
                placeholder="Search restaurants or cuisines..." 
                className="h-14 text-lg rounded-2xl shadow-lg pl-12" 
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            </div>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {restaurants.map((restaurant) => (
            <RestaurantCard 
              key={restaurant.id} 
              restaurant={{
                id: restaurant.id,
                name: restaurant.name,
                rating: restaurant.rating,
                time: restaurant.deliveryTime,
                description: restaurant.description || 'Delicious food',
                cuisines: restaurant.cuisine,
                emoji: getCuisineEmoji(restaurant.cuisine[0] || ''),
                image: restaurant.image || undefined,
              }} 
            />
          ))}
        </div>
      </div>
    </div>
  );
}