// app/admin/analytics/types.ts

export interface AnalyticsData {
  overview: {
    totalRevenue: number;
    totalOrders: number;
    totalUsers: number;
    totalRestaurants: number;
    avgOrderValue: number;
    completionRate: number;
  };
  revenue: {
    today: number;
    thisWeek: number;
    thisMonth: number;
    thisYear: number;
  };
  orders: {
    today: number;
    thisWeek: number;
    thisMonth: number;
    pending: number;
  };
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    orders: number;
  }>;
  ordersByStatus: Array<{
    status: string;
    _count: number;
  }>;
  topRestaurants: Array<{
    id: string;
    name: string;
    image: string | null;
    rating: number;
    totalOrders: number;
    totalRevenue: number;
  }>;
  topCustomers: Array<{
    id: string;
    name: string | null;
    email: string;
    totalOrders: number;
    totalSpent: number;
  }>;
}

export const CHART_COLORS = [
  '#FF6B35',
  '#FF8C42',
  '#FFB347',
  '#FFC857',
  '#4CAF50',
  '#FF4444',
];

export const statusColors: Record<string, string> = {
  PENDING: '#FFC857',
  CONFIRMED: '#4CAF50',
  PREPARING: '#2196F3',
  READY: '#9C27B0',
  OUT_FOR_DELIVERY: '#FF9800',
  DELIVERED: '#4CAF50',
  CANCELLED: '#FF4444',
};