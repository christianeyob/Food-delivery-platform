// app/admin/components/shared/StatCard.tsx
'use client';

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  accent?: string;
  loading?: boolean;
  href?: string;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
}

export function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  accent = "bg-blue-500",
  loading = false,
  href,
  trend
}: StatCardProps) {
  const CardWrapper = href ? 'a' : 'div';
  const props = href ? { href } : {};

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-16 mt-2" />
          <Skeleton className="h-4 w-16 mt-2" />
        </CardContent>
      </Card>
    );
  }

  return (
    <CardWrapper {...props} className={href ? "block" : ""}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
        <CardContent className="flex items-center justify-between p-6">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
            {trend && (
              <div className={cn(
                "flex items-center gap-1 mt-1 text-sm",
                trend.positive ? "text-green-500" : "text-red-500"
              )}>
                {trend.positive ? "↑" : "↓"}
                <span>{trend.value}% {trend.label}</span>
              </div>
            )}
          </div>
          <div className={cn("rounded-md p-3 text-white", accent)}>
            <Icon className="h-6 w-6" />
          </div>
        </CardContent>
      </Card>
    </CardWrapper>
  );
}