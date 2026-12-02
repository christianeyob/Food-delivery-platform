import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Mail } from 'lucide-react';
import { User } from '@/types';

function getInitials(user: User) {
  if (user.name) {
    return user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
  return user.email.slice(0, 2).toUpperCase();
}

export function ProfileHeader({ user }: { user: User }) {
  return (
    <div className="flex items-center gap-6 p-6 border rounded-lg bg-card">
      <Avatar className="h-24 w-24 border-4 border-orange-200">
        <AvatarImage src={user.image || undefined} />
        <AvatarFallback className="bg-orange-500 text-white text-3xl">
          {getInitials(user)}
        </AvatarFallback>
      </Avatar>
      <div>
        <h2 className="text-2xl font-bold">{user.name || 'User'}</h2>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Mail className="h-4 w-4" />
          <span>{user.email}</span>
          {!user.emailVerified && (
            <Badge variant="secondary" className="ml-2">Unverified</Badge>
          )}
        </div>
      </div>
    </div>
  );
}