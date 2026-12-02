// app/restaurants/search/page.tsx
import { searchRestaurants, getCuisineEmoji } from '@/lib/server';
import RestaurantCard from '@/components/restaurant-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import Link from 'next/link';

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q || '';
  
  console.log('🔍 SearchPage - Query:', query);
  
  const restaurants = query ? await searchRestaurants(query) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 py-12">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="mb-8">
          <Link href="/restaurants" className="text-orange-600 hover:underline mb-4 inline-block">
            ← Back to all restaurants
          </Link>
          <h1 className="text-3xl font-bold mb-2">Search Results</h1>
          <p className="text-muted-foreground">
            {restaurants.length} {restaurants.length === 1 ? 'restaurant' : 'restaurants'} found for "{query}"
          </p>
        </div>

        {/* Search Form */}
        <form action="/restaurants/search" className="max-w-2xl mb-12">
          <div className="relative">
            <Input 
              name="q"
              defaultValue={query}
              placeholder="Search restaurants or cuisines..." 
              className="h-14 text-lg rounded-2xl shadow-lg pl-12" 
            />
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>
        </form>

        {/* Results */}
        {restaurants.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-muted-foreground mb-4">No restaurants found matching "{query}"</p>
            <Link href="/restaurants">
              <Button>Browse All Restaurants</Button>
            </Link>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}