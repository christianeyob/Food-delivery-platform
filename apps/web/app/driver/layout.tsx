// app/driver/layout.tsx
import { getServerUser } from '@/lib/server';
import { redirect } from 'next/navigation';
import { getHomePathForRole } from '@/lib/role-redirect';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Bike, Package } from 'lucide-react';

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'DRIVER') redirect(getHomePathForRole(user.role));

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Driver Top Navbar */}
      <header className="bg-white dark:bg-gray-900 border-b sticky top-0 z-10">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Bike className="h-6 w-6 text-orange-500" />
            <span>Driver Portal</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/driver">
              <Button variant="ghost" size="sm">Available</Button>
            </Link>
            <Link href="/driver/deliveries">
              <Button variant="ghost" size="sm">
                <Package className="h-4 w-4 mr-2" /> My Deliveries
              </Button>
            </Link>
          </nav>
        </div>
      </header>
      <main className="container mx-auto px-6 py-8">{children}</main>
    </div>
  );
}