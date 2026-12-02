// app/admin/components/dashboard/DashboardClient.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '../shared/PageHeader';

interface DashboardClientProps {
  children: React.ReactNode;
  onRefresh: () => Promise<void>;
}

export function DashboardClient({ children, onRefresh }: DashboardClientProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const router = useRouter();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your business"
        onRefresh={handleRefresh}
        isLoading={isRefreshing}
      />
      {children}
    </div>
  );
}