// app/(restaurant)/components/dashboard/TopItems.tsx
'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, TrendingUp, Award } from 'lucide-react';

interface TopItemsProps {
  items: Array<{
    menuItemId: string;
    _sum: {
      quantity: number | null;
    };
    menuItem?: {
      id: string;
      name: string;
      price: number;
      image: string | null;
    };
  }>;
}

export function TopItems({ items }: TopItemsProps) {
  const getRankBadge = (index: number) => {
    if (index === 0) return 'bg-yellow-500';
    if (index === 1) return 'bg-gray-400';
    if (index === 2) return 'bg-orange-600';
    return 'bg-muted-foreground';
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-green-500" />
          Top Selling Items
        </CardTitle>
        <Link href="/restaurant/menu">
          <Button variant="ghost" size="sm">
            View Menu
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {items && items.length > 0 ? (
          <div className="space-y-3">
            {items.slice(0, 5).map((item, index) => (
              <div
                key={item.menuItemId}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                {/* Rank */}
                <div
                  className={`h-7 w-7 rounded-full flex items-center justify-center text-white text-xs font-bold ${getRankBadge(
                    index
                  )}`}
                >
                  {index + 1}
                </div>

                {/* Image */}
                {item.menuItem?.image && (
                  <div className="relative h-10 w-10 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={item.menuItem.image}
                      alt={item.menuItem.name || 'Item'}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {item.menuItem?.name || 'Unknown Item'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ${item.menuItem?.price.toFixed(2) || '0.00'}
                  </p>
                </div>

                {/* Sales */}
                <div className="text-right">
                  <p className="font-bold text-sm">
                    {item._sum.quantity || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">sold</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No sales data yet
          </div>
        )}
      </CardContent>
    </Card>
  );
}