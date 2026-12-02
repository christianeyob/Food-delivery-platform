// features/admin/types.ts

export type UserRole = 'CUSTOMER' | 'RESTAURANT' | 'DRIVER' | 'ADMIN';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type RestaurantStatus = 'PENDING' | 'APPROVED' | 'SUSPENDED' | 'REJECTED';

// Matches getAllUsers()
export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count: {
    orders: number;
    reviews: number;
  };
}

// Matches getAllOrders()
export interface AdminOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
  restaurant: {
    id: string;
    name: string;
  };
  items: any[]; // We can type this better later
}

// Matches getAllRestaurants()
export interface AdminRestaurant {
  id: string;
  name: string;
  description: string | null;
  rating: number;
  image: string | null;
  isActive: boolean;
  status: RestaurantStatus;
  createdAt: string;
  _count: {
    menuItems: number;
    orders: number;
    reviews: number;
  };
}