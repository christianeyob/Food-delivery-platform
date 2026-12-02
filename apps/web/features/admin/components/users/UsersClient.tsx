'use client';

import { useState } from 'react';
import { AdminUser } from '@/features/admin/types';
import { UsersFilters } from './UsersFilters';
import { UsersTable } from './UsersTable';

export function UsersClient({ initialUsers }: { initialUsers: AdminUser[] }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = initialUsers.filter(user => 
    (user.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Manage users and their permissions</p>
        </div>
        <UsersFilters searchTerm={searchTerm} onSearchChange={setSearchTerm} />
      </div>
      
      <UsersTable users={filteredUsers} />
    </div>
  );
}