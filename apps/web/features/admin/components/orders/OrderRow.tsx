// app/admin/orders/components/OrderRow.tsx
'use client';

import { Eye, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TableCell, TableRow } from '@/components/ui/table';
import {
  Order,
  statusColors,
  statusLabels,
  statusOptions,
  paymentStatusColors,
} from './types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface OrderRowProps {
  order: Order;
  onStatusChange: (orderId: string, status: string) => void;
  onViewDetails: (order: Order) => void;
  isLoading?: boolean;
}

export function OrderRow({
  order,
  onStatusChange,
  onViewDetails,
  isLoading = false,
}: OrderRowProps) {
  // Truncate items for preview
  const itemCount = order.items?.length || 0;
  const firstItems = order.items?.slice(0, 2) || [];

  return (
    <TableRow className="hover:bg-muted/50">
      {/* Order Info */}
      <TableCell>
        <div>
          <p className="font-medium">#{order.orderNumber}</p>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {format(new Date(order.createdAt), 'MMM d, h:mm a')}
          </p>
        </div>
      </TableCell>

      {/* Customer */}
      <TableCell>
        <div>
          <p className="font-medium">{order.user?.name || 'N/A'}</p>
          <p className="text-xs text-muted-foreground">{order.user?.email}</p>
        </div>
      </TableCell>

      {/* Restaurant */}
      <TableCell>
        <p className="text-sm">{order.restaurant?.name || 'N/A'}</p>
      </TableCell>

      {/* Items Preview */}
      <TableCell>
        <div className="space-y-1">
          {firstItems.map((item) => (
            <p key={item.id} className="text-xs">
              {item.quantity}x {item.itemName}
            </p>
          ))}
          {itemCount > 2 && (
            <p className="text-xs text-muted-foreground">
              +{itemCount - 2} more
            </p>
          )}
        </div>
      </TableCell>

      {/* Total */}
      <TableCell className="text-right">
        <div>
          <p className="font-semibold">${order.total.toFixed(2)}</p>
          <Badge className={cn("text-xs", paymentStatusColors[order.paymentStatus])}>
            {order.paymentStatus}
          </Badge>
        </div>
      </TableCell>

      {/* Status Dropdown */}
      <TableCell>
        <Select
          value={order.status}
          onValueChange={(value) => onStatusChange(order.id, value)}
          disabled={isLoading}
        >
          <SelectTrigger className="w-[160px] h-8">
            <SelectValue>
              <Badge className={statusColors[order.status]}>
                {statusLabels[order.status]}
              </Badge>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((status) => (
              <SelectItem 
                key={status} 
                value={status}
                className={status === order.status ? 'bg-accent font-semibold' : ''}
              >
                <div className="flex items-center gap-2">
                  <Badge className={statusColors[status]}>
                    {statusLabels[status]}
                  </Badge>
                  {status === order.status && (
                    <span className="text-xs text-muted-foreground">✓</span>
                  )}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>

      {/* View Details */}
      <TableCell className="text-right">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onViewDetails(order)}
        >
          <Eye className="h-4 w-4" />
        </Button>
      </TableCell>
    </TableRow>
  );
}