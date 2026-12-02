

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
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    menuItems: number;
    orders: number;
    reviews: number;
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
  spicyLevel: number | null;
  isVegetarian: boolean;
  isPopular: boolean;
  restaurantId: string;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  itemName: string;
  specialInstructions: string | null;
  menuItemId: string;
  menuItem?: MenuItem;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: string | null;
  paymentStatus: string;
  deliveryAddress: unknown;
  specialInstructions: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  restaurantId: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    phone: string | null;
  };
  items: OrderItem[];
}

export const statusColors: Record<OrderStatus, string> = {
  PENDING: 'bg-yellow-500',
  CONFIRMED: 'bg-blue-500',
  PREPARING: 'bg-purple-500',
  READY: 'bg-indigo-500',
  OUT_FOR_DELIVERY: 'bg-orange-500',
  DELIVERED: 'bg-green-500',
  CANCELLED: 'bg-red-500',
};

export const statusLabels: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY: 'Ready for Pickup',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export const statusOptions: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'READY',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export const menuCategories = [
  'Appetizers',
  'Main Course',
  'Pizza',
  'Burgers',
  'Sushi',
  'Salads',
  'Soups',
  'Desserts',
  'Drinks',
  'Sides',
  'Other',
] as const;