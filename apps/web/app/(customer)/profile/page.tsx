
import { getServerUser } from '@/lib/server';
import { redirect } from 'next/navigation';
import { getHomePathForRole } from '@/lib/role-redirect';

import { getFullProfile } from '@/features/profile/profile.actions';
import { ProfileHeader } from '@/features/profile/components/profile-header';
import { PasswordForm } from '@/features/profile/components/password-form';
import { ProfileEditForm } from '@/features/profile/components/profile-edit-form';
import { ProfileInfo } from '@/features/profile/components/profile-info';

export default async function ProfilePage() {
  const authUser = await getServerUser();
  if (!authUser) redirect('/auth/signin');
  if (authUser.role !== 'CUSTOMER') redirect(getHomePathForRole(authUser.role));

  const profile = (await getFullProfile()) ?? authUser;

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-6 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            My Profile
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage your account settings and preferences
          </p>
        </div>

        <ProfileHeader user={profile} />

        <div className="grid gap-6 mt-8">
          <ProfileInfo user={profile} />
          <ProfileEditForm user={profile} />
          <PasswordForm />
        </div>
      </div>
    </div>
  );
}