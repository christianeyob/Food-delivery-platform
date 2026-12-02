// web/lib/role-redirect.ts
import { User } from '@/types';

export type UserRole = User['role'];

export const ROLE_HOME: Record<UserRole, string> = {
  CUSTOMER:   '/',
  RESTAURANT: '/restaurant',
  ADMIN:      '/admin',
  DRIVER:     '/driver',
};

/** Where a user should land after login / when already signed in. */
export function getHomePathForRole(role?: UserRole | null): string {
  if (!role) return '/';
  return ROLE_HOME[role] ?? '/';
}

/** Which roles may access a given area. */
export const ROUTE_ROLES: { prefix: string; roles: UserRole[] }[] = [
  { prefix: '/admin',      roles: ['ADMIN'] },
  { prefix: '/restaurant', roles: ['RESTAURANT'] },
  { prefix: '/driver',     roles: ['DRIVER'] },
];