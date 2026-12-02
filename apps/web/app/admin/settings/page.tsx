import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SettingsClient } from '../../../features/admin/components/settings/SettingsClient';
import { AppSettings } from '../../../features/admin/components/settings/types';
import { getServerUser } from '@/lib/server';
import { getHomePathForRole } from '@/lib/role-redirect';

const defaultSettings: AppSettings = {
  general: {
    siteName: 'FoodDash',
    siteDescription: 'Delicious food delivered to your door',
    supportEmail: 'support@fooddash.com',
    supportPhone: '+1 234-567-8900',
    maintenanceMode: false,
    allowRegistration: true,
    defaultCurrency: 'USD',
    defaultLanguage: 'en',
  },
  delivery: {
    defaultDeliveryFee: 2.99,
    minOrderAmount: 10.00,
    maxDeliveryDistance: 15,
    estimatedDeliveryTime: 30,
    freeDeliveryThreshold: 50.00,
    allowScheduledOrders: true,
  },
  payment: {
    stripeEnabled: true,
    stripePublicKey: 'pk_test_...',
    cashOnDelivery: true,
    walletEnabled: false,
    testMode: true,
  },
  notifications: {
    emailEnabled: true,
    smsEnabled: false,
    pushEnabled: true,
    orderConfirmation: true,
    orderStatusUpdate: true,
    promotionalEmails: false,
  },
  security: {
    requireEmailVerification: false,
    twoFactorAuth: false,
    sessionTimeout: 7,
    maxLoginAttempts: 5,
  },
};

export default async function AdminSettingsPage() {
  // ✅ Role check BEFORE any fetch
  const user = await getServerUser();
  if (!user) redirect('/auth/signin');
  if (user.role !== 'ADMIN') redirect(getHomePathForRole(user.role));

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('better-auth.session_token');

  if (!sessionToken) {
    redirect('/auth/signin');
  }

  let settings = defaultSettings;

  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const response = await fetch(`${API_URL}/api/admin/settings`, {
      headers: {
        'Cookie': `better-auth.session_token=${sessionToken.value}`,
      },
      cache: 'no-store',
    });

    if (response.ok) {
      settings = await response.json();
    }
  } catch (err) {
    console.error('Failed to load settings:', err);
  }

  return <SettingsClient initialSettings={settings} />;
}