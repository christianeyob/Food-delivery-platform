'use client';

import { AdminUser } from '@/features/admin/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ShieldAlert, ShieldCheck, Mail, Phone } from 'lucide-react';

export function UserRow({ user }: { user: AdminUser }) {
  return (
    <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
      <td className="p-4 align-middle">
        <div className="font-medium">{user.name || 'N/A'}</div>
        <div className="flex items-center text-xs text-muted-foreground gap-2 mt-1">
          <Mail className="h-3 w-3" /> {user.email}
        </div>
        {user.phone && (
          <div className="flex items-center text-xs text-muted-foreground gap-2 mt-1">
            <Phone className="h-3 w-3" /> {user.phone}
          </div>
        )}
      </td>
      <td className="p-4 align-middle">
        <Badge variant={user.role === 'ADMIN' ? 'destructive' : user.role === 'RESTAURANT' ? 'default' : 'secondary'}>
          {user.role}
        </Badge>
      </td>
      <td className="p-4 align-middle">
        <Badge variant={user.isActive ? 'outline' : 'secondary'} className={user.isActive ? 'text-green-600 border-green-200 bg-green-50' : 'text-red-600 border-red-200 bg-red-50'}>
          {user.isActive ? 'Active' : 'Inactive'}
        </Badge>
      </td>
      <td className="p-4 align-middle text-center">
        <div className="text-sm font-medium">{user._count.orders}</div>
        <div className="text-xs text-muted-foreground">Orders</div>
      </td>
      <td className="p-4 align-middle text-muted-foreground text-sm">
        {format(new Date(user.createdAt), 'MMM d, yyyy')}
      </td>
    </tr>
  );
}