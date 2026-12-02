'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../provider'; // ✅ Updated path
import { getHomePathForRole } from '@/lib/role-redirect';

/**
 * Use at the top of any page that requires a signed-in CUSTOMER.
 * - Guest  → /auth/signin?next=<current path>
 * - Wrong role → their home (/admin, /restaurant, …)
 */
export function useRequireAuth(requiredRole: 'CUSTOMER' = 'CUSTOMER') {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace(`/auth/signin?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (user.role !== requiredRole) {
      const home = getHomePathForRole(user.role);
      if (home !== pathname) router.replace(home);
    }
  }, [user, isLoading, router, pathname, requiredRole]);

  const ready = !isLoading && !!user && user.role === requiredRole;
  return { ready, user };
}