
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
   _count?: {  // ✅ Add this optional property
    reviews?: number;
    orders?: number;
    menuItems?: number;
  };
}

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image: string | null;
  isAvailable: boolean;
  preparationTime: number | null;
  spicyLevel: number;
  isVegetarian: boolean;
  isPopular: boolean;
  restaurantId: string;
}

export interface RestaurantWithMenu extends Restaurant {
  menuItems: MenuItem[];
}
