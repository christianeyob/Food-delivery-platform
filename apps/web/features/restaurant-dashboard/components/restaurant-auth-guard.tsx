// app/restaurant/components/restaurant-auth-guard.tsx
'use client';

import { useAuth } from '@/features/auth/provider';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function RestaurantAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace('/auth/signin');
      return;
    }

    // ✅ Only RESTAURANT and ADMIN allowed
    if (user.role !== 'RESTAURANT' && user.role !== 'ADMIN') {
      console.warn(
        `🚫 RestaurantAuthGuard: Role "${user.role}" not allowed on ${pathname}`
      );
      router.replace('/');
    }
  }, [user, isLoading, router, pathname]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  if (!user || (user.role !== 'RESTAURANT' && user.role !== 'ADMIN')) {
    return null;
  }

  return <>{children}</>;
}