/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useTransition } from 'react';
import { deleteMenuItemAction } from '@/features/restaurant-dashboard/lib/actions';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { MenuItemForm } from './menu-item-form';

export function MenuClient({ initialItems }: { initialItems: any[] }) {
  const [items, setItems] = useState(initialItems);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    startTransition(async () => {
      try {
        await deleteMenuItemAction(id);
        toast.success('Item deleted');
        // Remove from local state for instant UI update
        setItems((prev) => prev.filter((item) => item.id !== id));
      } catch (error) {
        toast.error('Failed to delete item');
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Menu Management</h1>
          <p className="text-muted-foreground">Manage your food items</p>
        </div>
        <Button onClick={() => { setEditingItem(null); setIsFormOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" /> Add Item
        </Button>
      </div>

      {isFormOpen && (
        <MenuItemForm 
          initialData={editingItem} 
          onSuccess={() => { setIsFormOpen(false); setEditingItem(null); }} 
          onCancel={() => { setIsFormOpen(false); setEditingItem(null); }} 
        />
      )}

      <div className="rounded-md border bg-card">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-muted/50">
                <td className="px-4 py-3 font-medium">{item.name}</td>
                <td className="px-4 py-3">{item.category}</td>
                <td className="px-4 py-3">${item.price.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${item.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {item.isAvailable ? 'Available' : 'Out of Stock'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => { setEditingItem(item); setIsFormOpen(true); }}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(item.id)} disabled={isPending}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">No menu items yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}