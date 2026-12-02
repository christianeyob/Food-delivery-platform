// web/types/user.ts
export interface User {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  postalCode: string | null;
  emailVerified: boolean;
  image?: string | null;
  createdAt: string;
  updatedAt: string;
  role: 'CUSTOMER' | 'RESTAURANT' | 'DRIVER' | 'ADMIN';
  isActive: boolean;
}