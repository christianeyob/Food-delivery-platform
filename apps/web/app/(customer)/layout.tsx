'use client';

import { useAuth } from '@/features/auth/provider';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Navbar from '@/components/navbar';
import { getHomePathForRole } from '@/lib/role-redirect';

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading || !user) return;
    if (user.role !== 'CUSTOMER') {
      const home = getHomePathForRole(user.role);
      if (home !== '/' && pathname !== home) router.replace(home);
    }
  }, [user, isLoading, router, pathname]);

  if (!isLoading && user && user.role !== 'CUSTOMER') return null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}