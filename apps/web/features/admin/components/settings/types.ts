// app/admin/settings/types.ts

export interface AppSettings {
  general: {
    siteName: string;
    siteDescription: string;
    supportEmail: string;
    supportPhone: string;
    maintenanceMode: boolean;
    allowRegistration: boolean;
    defaultCurrency: string;
    defaultLanguage: string;
  };
  delivery: {
    defaultDeliveryFee: number;
    minOrderAmount: number;
    maxDeliveryDistance: number;
    estimatedDeliveryTime: number;
    freeDeliveryThreshold: number;
    allowScheduledOrders: boolean;
  };
  payment: {
    stripeEnabled: boolean;
    stripePublicKey: string;
    cashOnDelivery: boolean;
    walletEnabled: boolean;
    testMode: boolean;
  };
  notifications: {
    emailEnabled: boolean;
    smsEnabled: boolean;
    pushEnabled: boolean;
    orderConfirmation: boolean;
    orderStatusUpdate: boolean;
    promotionalEmails: boolean;
  };
  security: {
    requireEmailVerification: boolean;
    twoFactorAuth: boolean;
    sessionTimeout: number;
    maxLoginAttempts: number;
  };
}