// web/app/auth/signup/page.tsx
import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';
import { redirect } from 'next/navigation';
import { SignUpForm } from '@/features/auth/components/sign-up-form'; // ✅ Updated

export default async function SignUpPage() {
  const user = await getServerUser();
  if (user) redirect(getHomePathForRole(user.role));

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-0">
      <SignUpForm />
    </div>
  );
}