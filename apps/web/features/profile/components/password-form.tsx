'use client';

import { useState } from 'react';
import { useAuth } from '@/features/auth/provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { changePassword } from '@/features/profile/profile.actions';

export function PasswordForm() {
  const { signOut } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (data.newPassword !== data.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setIsLoading(true);
    try {
      await changePassword(data);
      toast.success('Password changed successfully');
      setData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 border rounded-lg bg-card space-y-6">
      <h3 className="text-lg font-semibold">Security Settings</h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="currentPassword">Current Password</Label>
          <Input
            id="currentPassword"
            name="currentPassword"
            type="password"
            value={data.currentPassword}
            onChange={handleChange}
            required
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              value={data.newPassword}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={data.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <Button type="submit" disabled={isLoading}>
          <Lock className="h-4 w-4 mr-2" />
          {isLoading ? 'Changing...' : 'Change Password'}
        </Button>
      </form>

      <div className="pt-4 border-t">
        <Button
          variant="destructive"
          onClick={() => signOut()}
          disabled={isLoading}
          className="w-full"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}