// web/app/auth/signin/page.tsx
import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';
import { redirect } from 'next/navigation';
import { SignInForm } from '@/features/auth/components/sign-in-form'; // ✅ Updated

export default async function SignInPage() {
  const user = await getServerUser();
  if (user) redirect(getHomePathForRole(user.role));

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <SignInForm />
    </div>
  );
}