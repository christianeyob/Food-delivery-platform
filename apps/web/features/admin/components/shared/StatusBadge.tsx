// app/admin/components/shared/StatusBadge.tsx
'use client';

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'secondary' | 'outline' | 'destructive';
  className?: string;
}

const statusVariants: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  // Order statuses
  DELIVERED: 'default',
  CONFIRMED: 'default',
  PREPARING: 'secondary',
  READY: 'secondary',
  PENDING: 'outline',
  CANCELLED: 'destructive',
  OUT_FOR_DELIVERY: 'secondary',
  // User statuses
  ACTIVE: 'default',
  INACTIVE: 'destructive',
  // Default
  default: 'outline',
};

const statusLabels: Record<string, string> = {
  DELIVERED: 'Delivered',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY: 'Ready',
  PENDING: 'Pending',
  CANCELLED: 'Cancelled',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
};

export function StatusBadge({ status, variant, className }: StatusBadgeProps) {
  const label = statusLabels[status] || status.replace('_', ' ');
  const variantType = variant || statusVariants[status] || statusVariants.default;

  return (
    <Badge variant={variantType} className={cn("capitalize", className)}>
      {label}
    </Badge>
  );
}