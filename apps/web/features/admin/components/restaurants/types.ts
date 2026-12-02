// app/admin/restaurants/types.ts

export interface Restaurant {
  id: string;
  name: string;
  description: string | null;
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  priceRange: string;
  image: string | null;
  bannerImage: string | null;
  cuisine: string[];
  address: string | null;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    menuItems: number;
    orders: number;
    reviews: number;
  };
}

export interface RestaurantStats {
  total: number;
  active: number;
  inactive: number;
  avgRating: number;
}