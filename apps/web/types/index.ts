// apps/web/types/index.ts
import { z } from 'zod';

// User schema (matches your backend)
export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable(),
  emailVerified: z.boolean(),
  image: z.string().nullable(),
  role: z.enum(['CUSTOMER', 'RESTAURANT', 'DRIVER', 'ADMIN']).default('CUSTOMER'),
  phone: z.string().nullable(),
  addressLine1: z.string().nullable(),
  addressLine2: z.string().nullable(),
  city: z.string().nullable(),
  postalCode: z.string().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  isActive: z.boolean().default(true),
});

export type User = z.infer<typeof UserSchema>;

// Profile update schema
export const UpdateProfileSchema = z.object({
  name: z.string().min(2, 'Name too short').optional(),
  phone: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;

// Change password schema
export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(8, 'Password must be at least 8 characters'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Password must be at least 8 characters'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;

// Address schema
export const AddressSchema = z.object({
  id: z.string(),
  label: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  city: z.string(),
  postalCode: z.string(),
  isDefault: z.boolean(),
  userId: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Address = z.infer<typeof AddressSchema>;

export const CreateAddressSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  addressLine1: z.string().min(1, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
  isDefault: z.boolean().default(false),
});

export type CreateAddressInput = z.infer<typeof CreateAddressSchema>;

// Form schemas (existing)
export const SignInSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password too short'),
});

export const SignUpSchema = z.object({
  name: z.string().min(2, 'Name too short'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password too short'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export type SignInInput = z.infer<typeof SignInSchema>;
export type SignUpInput = z.infer<typeof SignUpSchema>;
// web/types/index.ts (add these types)

// ... existing types ...

// ============================================
// CART TYPES
// ============================================

export interface CartItem {
  id: string;
  quantity: number;
  specialInstructions: string | null;
  menuItemId: string;
  menuItem: {
    id: string;
    name: string;
    price: number;
    image: string | null;
    restaurantId: string;
    description: string | null;
    isAvailable: boolean;
  };
  totalPrice?: number;
}

export interface Cart {
  items: CartItem[];
  summary: {
    subtotal: number;
    deliveryFee: number;
    tax: number;
    total: number;
    restaurantCount: number;
  };
}

// ============================================
// ORDER TYPES
// ============================================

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
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  deliveryAddress: any;
  specialInstructions: string | null;
  paymentMethod: string;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  estimatedDelivery: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  restaurantId: string;
  restaurant: {
    id: string;
    name: string;
    image: string | null;
    deliveryFee: number;
  };
  items: OrderItem[];
}

export interface CreateOrderDto {
  restaurantId: string;
  items: {
    menuItemId: string;
    quantity: number;
    specialInstructions?: string;
  }[];
  deliveryAddress?: string;
  specialInstructions?: string;
  paymentMethod?: string;
}
// web/types/index.ts - Add these types

// ============================================
// REVIEW TYPES
// ============================================

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  orderId: string;
  customerId: string;
  restaurantId: string;
  createdAt: string;
  updatedAt: string;
  customer: {
    id: string;
    name: string | null;
    image: string | null;
  };
  order?: {
    id: string;
    orderNumber: string;
  };
}