// app/admin/settings/components/PaymentSettings.tsx
'use client';

import { useState, useTransition } from 'react';
import { Save, Loader2, CreditCard, Lock, AlertCircle } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { updateSettings } from './setting';
import { toast } from 'sonner';
import { AppSettings } from './types';

interface PaymentSettingsProps {
  settings: AppSettings['payment'];
}

export function PaymentSettings({ settings }: PaymentSettingsProps) {
  const [formData, setFormData] = useState(settings);
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      try {
        await updateSettings('payment', formData);
        toast.success('Payment settings saved');
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Failed to save');
      }
    });
  };

  return (
    <div className="space-y-6">
      {formData.testMode && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
          <AlertCircle className="h-5 w-5 text-yellow-600" />
          <div>
            <p className="font-medium text-yellow-800 dark:text-yellow-200">
              Test Mode Enabled
            </p>
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              Payments are simulated. Disable for production.
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Stripe Configuration
          </CardTitle>
          <CardDescription>
            Configure Stripe for online payments
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <p className="font-medium">Enable Stripe</p>
              <p className="text-sm text-muted-foreground">
                Accept online payments via Stripe
              </p>
            </div>
            <Switch
              checked={formData.stripeEnabled}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, stripeEnabled: checked })
              }
            />
          </div>

          {formData.stripeEnabled && (
            <>
              <div className="space-y-2">
                <Label htmlFor="stripePublicKey">Stripe Public Key</Label>
                <Input
                  id="stripePublicKey"
                  value={formData.stripePublicKey}
                  onChange={(e) =>
                    setFormData({ ...formData, stripePublicKey: e.target.value })
                  }
                  placeholder="pk_test_..."
                />
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Lock className="h-4 w-4" />
                <span>Secret key is stored securely in environment variables</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Other Payment Methods</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <p className="font-medium">Cash on Delivery</p>
              <p className="text-sm text-muted-foreground">
                Allow customers to pay on delivery
              </p>
            </div>
            <Switch
              checked={formData.cashOnDelivery}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, cashOnDelivery: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2">
              <p className="font-medium">Wallet</p>
              <Badge variant="outline">Coming Soon</Badge>
            </div>
            <Switch
              checked={formData.walletEnabled}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, walletEnabled: checked })
              }
              disabled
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