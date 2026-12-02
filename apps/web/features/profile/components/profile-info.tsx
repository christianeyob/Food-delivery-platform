import { Phone, MapPin, Calendar } from 'lucide-react';
import { User } from '@/types';

export function ProfileInfo({ user }: { user: User }) {
  return (
    <div className="p-6 border rounded-lg bg-card space-y-6">
      <h3 className="text-lg font-semibold">Account Information</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex items-start gap-3">
          <Phone className="h-5 w-5 text-orange-500 mt-0.5" />
          <div>
            <p className="text-sm text-muted-foreground">Phone</p>
            <p className="font-medium">{user.phone || 'Not set'}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-orange-500 mt-0.5" />
          <div>
            <p className="text-sm text-muted-foreground">Address</p>
            <p className="font-medium">
              {user.addressLine1 ? (
                <>
                  {user.addressLine1}
                  {user.addressLine2 && <><br />{user.addressLine2}</>}
                  <br />{user.city}, {user.postalCode}
                </>
              ) : (
                'No address set'
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3 pt-4 border-t">
        <Calendar className="h-5 w-5 text-orange-500 mt-0.5" />
        <div>
          <p className="text-sm text-muted-foreground">Member since</p>
          <p className="font-medium">
            {new Date(user.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
      </div>
    </div>
  );
}