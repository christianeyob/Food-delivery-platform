'use client';

import { AdminUser } from '@/features/admin/types';
import { UserRow } from './UserRow';

export function UsersTable({ users }: { users: AdminUser[] }) {
  return (
    <div className="rounded-md border bg-card">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
          <tr>
            <th className="h-12 px-4 align-middle font-medium">User Details</th>
            <th className="h-12 px-4 align-middle font-medium">Role</th>
            <th className="h-12 px-4 align-middle font-medium">Status</th>
            <th className="h-12 px-4 align-middle font-medium text-center">Activity</th>
            <th className="h-12 px-4 align-middle font-medium">Joined Date</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserRow key={user.id} user={user} />
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-muted-foreground">
                No users found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}