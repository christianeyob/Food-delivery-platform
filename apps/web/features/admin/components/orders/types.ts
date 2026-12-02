// app/admin/orders/types.ts

export interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  itemName: string;
  specialInstructions: string | null;
  menuItemId: string;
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
  specialInstructions: string | null;
  deliveryAddress: any;
  createdAt: string;
  updatedAt: string;
  deliveredAt: string | null;
  estimatedDelivery: string | null;
  user: {
    id: string;
    name: string | null;
    email: string;
    phone?: string | null;
  };
  restaurant: {
    id: string;
    name: string;
    image?: string | null;
  };
  items: OrderItem[];
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export const statusOptions: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'READY',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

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
  READY: 'Ready',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export const paymentStatusColors: Record<string, string> = {
  PENDING: 'bg-yellow-500',
  PAID: 'bg-green-500',
  FAILED: 'bg-red-500',
  REFUNDED: 'bg-gray-500',
};