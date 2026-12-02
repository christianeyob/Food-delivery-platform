// app/admin/settings/components/DeliverySettings.tsx
'use client';

import { useState, useTransition } from 'react';
import { Save, Loader2, Truck } from 'lucide-react';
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
import { updateSettings } from './setting';
import { toast } from 'sonner';
import { AppSettings } from './types';

interface DeliverySettingsProps {
  settings: AppSettings['delivery'];
}

export function DeliverySettings({ settings }: DeliverySettingsProps) {
  const [formData, setFormData] = useState(settings);
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      try {
        await updateSettings('delivery', formData);
        toast.success('Delivery settings saved');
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
            <Truck className="h-5 w-5" />
            Delivery Configuration
          </CardTitle>
          <CardDescription>
            Configure delivery fees, times, and restrictions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="defaultDeliveryFee">Default Delivery Fee ($)</Label>
              <Input
                id="defaultDeliveryFee"
                type="number"
                step="0.01"
                value={formData.defaultDeliveryFee}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    defaultDeliveryFee: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minOrderAmount">Minimum Order Amount ($)</Label>
              <Input
                id="minOrderAmount"
                type="number"
                step="0.01"
                value={formData.minOrderAmount}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    minOrderAmount: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxDeliveryDistance">
                Max Delivery Distance (km)
              </Label>
              <Input
                id="maxDeliveryDistance"
                type="number"
                value={formData.maxDeliveryDistance}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    maxDeliveryDistance: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimatedDeliveryTime">
                Estimated Delivery Time (min)
              </Label>
              <Input
                id="estimatedDeliveryTime"
                type="number"
                value={formData.estimatedDeliveryTime}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    estimatedDeliveryTime: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="freeDeliveryThreshold">
              Free Delivery Threshold ($)
            </Label>
            <Input
              id="freeDeliveryThreshold"
              type="number"
              step="0.01"
              value={formData.freeDeliveryThreshold}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  freeDeliveryThreshold: parseFloat(e.target.value) || 0,
                })
              }
            />
            <p className="text-xs text-muted-foreground">
              Orders above this amount get free delivery
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Delivery Options</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
            <div>
              <p className="font-medium">Allow Scheduled Orders</p>
              <p className="text-sm text-muted-foreground">
                Let customers schedule orders for later
              </p>
            </div>
            <Switch
              checked={formData.allowScheduledOrders}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, allowScheduledOrders: checked })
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