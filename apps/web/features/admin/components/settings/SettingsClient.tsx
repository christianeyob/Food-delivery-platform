// app/admin/settings/components/SettingsClient.tsx
'use client';

import { useState } from 'react';
import {
  Settings as SettingsIcon,
  Truck,
  CreditCard,
  Bell,
  Shield,
} from 'lucide-react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { GeneralSettings } from './GeneralSettings';
import { PaymentSettings } from './PaymentSettings';
import { SecuritySettings } from './SecuritySettings';
import { AppSettings } from './types';
import { NotificationSettings } from './NotificationSettings';
import { DeliverySettings } from './DeliverySettings';

interface SettingsClientProps {
  initialSettings: AppSettings;
}

export function SettingsClient({ initialSettings }: SettingsClientProps) {
  const [activeTab, setActiveTab] = useState('general');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your application settings and configuration
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <SettingsIcon className="h-4 w-4" />
            <span className="hidden sm:inline">General</span>
          </TabsTrigger>
          <TabsTrigger value="delivery" className="flex items-center gap-2">
            <Truck className="h-4 w-4" />
            <span className="hidden sm:inline">Delivery</span>
          </TabsTrigger>
          <TabsTrigger value="payment" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            <span className="hidden sm:inline">Payment</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Security</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <GeneralSettings settings={initialSettings.general} />
        </TabsContent>

        <TabsContent value="delivery">
          <DeliverySettings settings={initialSettings.delivery} />
        </TabsContent>

        <TabsContent value="payment">
          <PaymentSettings settings={initialSettings.payment} />
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationSettings settings={initialSettings.notifications} />
        </TabsContent>

        <TabsContent value="security">
          <SecuritySettings settings={initialSettings.security} />
        </TabsContent>
      </Tabs>
    </div>
  );
}