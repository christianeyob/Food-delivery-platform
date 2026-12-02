// app/admin/settings/components/NotificationSettings.tsx
'use client';

import { useState, useTransition } from 'react';
import { Save, Loader2, Bell, Mail, MessageSquare, Smartphone } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { AppSettings } from './types';
import { updateSettings } from './setting';

interface NotificationSettingsProps {
  settings: AppSettings['notifications'];
}

export function NotificationSettings({ settings }: NotificationSettingsProps) {
  const [formData, setFormData] = useState(settings);
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      try {
        await updateSettings('notifications', formData);
        toast.success('Notification settings saved');
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to save');
      }
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Channels
          </CardTitle>
          <CardDescription>
            Choose how users receive notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-blue-500" />
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className="text-sm text-muted-foreground">
                  Send notifications via email
                </p>
              </div>
            </div>
            <Switch
              checked={formData.emailEnabled}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, emailEnabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-3">
              <MessageSquare className="h-5 w-5 text-green-500" />
              <div>
                <p className="font-medium">SMS Notifications</p>
                <p className="text-sm text-muted-foreground">
                  Send notifications via SMS
                </p>
              </div>
            </div>
            <Switch
              checked={formData.smsEnabled}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, smsEnabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-3">
              <Smartphone className="h-5 w-5 text-purple-500" />
              <div>
                <p className="font-medium">Push Notifications</p>
                <p className="text-sm text-muted-foreground">
                  Send push notifications to mobile devices
                </p>
              </div>
            </div>
            <Switch
              checked={formData.pushEnabled}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, pushEnabled: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notification Types</CardTitle>
          <CardDescription>
            Choose which events trigger notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <p className="font-medium">Order Confirmation</p>
              <p className="text-sm text-muted-foreground">
                Send when customer places an order
              </p>
            </div>
            <Switch
              checked={formData.orderConfirmation}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, orderConfirmation: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <p className="font-medium">Order Status Updates</p>
              <p className="text-sm text-muted-foreground">
                Notify when order status changes
              </p>
            </div>
            <Switch
              checked={formData.orderStatusUpdate}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, orderStatusUpdate: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <p className="font-medium">Promotional Emails</p>
              <p className="text-sm text-muted-foreground">
                Send marketing and promotional content
              </p>
            </div>
            <Switch
              checked={formData.promotionalEmails}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, promotionalEmails: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}