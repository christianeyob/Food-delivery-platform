// backend/src/admin/admin.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // ============================================
  // DASHBOARD STATS
  // ============================================

  async getDashboardStats() {
    const [
      totalUsers,
      totalOrders,
      totalRestaurants,
      totalRevenue,
      pendingOrders,
      recentOrders,
      ordersByStatus,
      monthlyRevenue,
      topRestaurants,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.order.count(),
      this.prisma.restaurant.count(),
      this.prisma.order.aggregate({
        where: { status: 'DELIVERED' },
        _sum: { total: true },
      }),
      this.prisma.order.count({
        where: { status: 'PENDING' },
      }),
      this.prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { name: true, email: true },
          },
          restaurant: {
            select: { name: true },
          },
        },
      }),
      this.prisma.order.groupBy({
        by: ['status'],
        _count: true,
      }),
      this.getMonthlyRevenue(),
      this.getTopRestaurants(5),
    ]);

    return {
      totalUsers,
      totalOrders,
      totalRestaurants,
      totalRevenue: totalRevenue._sum.total || 0,
      pendingOrders,
      recentOrders,
      ordersByStatus,
      monthlyRevenue,
      topRestaurants,
    };
  }

  async getMonthlyRevenue() {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const orders = await this.prisma.order.findMany({
      where: {
        status: 'DELIVERED',
        deliveredAt: {
          gte: sixMonthsAgo,
        },
      },
      select: {
        total: true,
        deliveredAt: true,
      },
    });

    const monthlyData = orders.reduce(
      (acc, order) => {
        if (order.deliveredAt) {
          const month = order.deliveredAt.toLocaleString('default', {
            month: 'short',
          });
          acc[month] = (acc[month] || 0) + order.total;
        }
        return acc;
      },
      {} as Record<string, number>,
    );

    return Object.entries(monthlyData).map(([month, revenue]) => ({
      month,
      revenue,
    }));
  }

  async getTopRestaurants(limit: number = 10) {
    return this.prisma.restaurant.findMany({
      take: limit,
      orderBy: { rating: 'desc' },
      include: {
        _count: {
          select: {
            orders: true,
            reviews: true,
          },
        },
      },
    });
  }

  // ============================================
  // USER MANAGEMENT
  // ============================================

  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            orders: true,
            reviews: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        addressLine1: true,
        addressLine2: true,
        city: true,
        postalCode: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            orders: true,
            reviews: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateUserRole(userId: string, role: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { role: role as any },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });
  }

  async toggleUserStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });
  }

  async deleteUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === 'ADMIN') {
      throw new Error('Cannot delete admin users');
    }

    await this.prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'User deleted successfully' };
  }

  // ============================================
  // ORDER MANAGEMENT
  // ============================================

  async getAllOrders() {
    return this.prisma.order.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
        items: {
          include: {
            menuItem: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getOrderById(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        restaurant: true,
        items: {
          include: {
            menuItem: true,
          },
        },
        review: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        restaurant: true,
        items: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    if (status === 'DELIVERED' && !order.deliveredAt) {
      await this.prisma.order.update({
        where: { id: orderId },
        data: { deliveredAt: new Date() },
      });
    }

    return updatedOrder;
  }

  // ============================================
  // RESTAURANT MANAGEMENT
  // ============================================

  async getAllRestaurants() {
    return this.prisma.restaurant.findMany({
      include: {
        _count: {
          select: {
            menuItems: true,
            orders: true,
            reviews: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getRestaurantById(restaurantId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: {
        menuItems: true,
        orders: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        reviews: {
          include: {
            customer: {
              select: {
                name: true,
                email: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            menuItems: true,
            orders: true,
            reviews: true,
          },
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return restaurant;
  }

  async toggleRestaurantStatus(restaurantId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return this.prisma.restaurant.update({
      where: { id: restaurantId },
      data: { isActive: !restaurant.isActive },
    });
  }

  async deleteRestaurant(restaurantId: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    await this.prisma.restaurant.delete({
      where: { id: restaurantId },
    });

    return { message: 'Restaurant deleted successfully' };
  }

  // ============================================
  // ANALYTICS - COMPLETE VERSION
  // ============================================

  async getAnalytics() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    const yearAgo = new Date(today);
    yearAgo.setFullYear(yearAgo.getFullYear() - 1);

    // ============================================
    // OVERVIEW STATS
    // ============================================
    const [totalRevenue, totalOrders, totalUsers, totalRestaurants] =
      await Promise.all([
        this.prisma.order.aggregate({
          where: { status: 'DELIVERED' },
          _sum: { total: true },
        }),
        this.prisma.order.count(),
        this.prisma.user.count(),
        this.prisma.restaurant.count(),
      ]);

    // ============================================
    // REVENUE BREAKDOWN
    // ============================================
    const [revenueToday, revenueThisWeek, revenueThisMonth, revenueThisYear] =
      await Promise.all([
        this.prisma.order.aggregate({
          where: { status: 'DELIVERED', deliveredAt: { gte: today } },
          _sum: { total: true },
        }),
        this.prisma.order.aggregate({
          where: { status: 'DELIVERED', deliveredAt: { gte: weekAgo } },
          _sum: { total: true },
        }),
        this.prisma.order.aggregate({
          where: { status: 'DELIVERED', deliveredAt: { gte: monthAgo } },
          _sum: { total: true },
        }),
        this.prisma.order.aggregate({
          where: { status: 'DELIVERED', deliveredAt: { gte: yearAgo } },
          _sum: { total: true },
        }),
      ]);

    // ============================================
    // ORDERS BREAKDOWN
    // ============================================
    const [ordersToday, ordersThisWeek, ordersThisMonth, ordersPending] =
      await Promise.all([
        this.prisma.order.count({ where: { createdAt: { gte: today } } }),
        this.prisma.order.count({ where: { createdAt: { gte: weekAgo } } }),
        this.prisma.order.count({ where: { createdAt: { gte: monthAgo } } }),
        this.prisma.order.count({ where: { status: 'PENDING' } }),
      ]);

    // ============================================
    // MONTHLY REVENUE (Last 6 Months)
    // ============================================
    const monthlyRevenue: Array<{
      month: string;
      revenue: number;
      orders: number;
    }> = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date();
      monthStart.setMonth(monthStart.getMonth() - i);
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const monthEnd = new Date(monthStart);
      monthEnd.setMonth(monthEnd.getMonth() + 1);

      const [revenue, orders] = await Promise.all([
        this.prisma.order.aggregate({
          where: {
            status: 'DELIVERED',
            deliveredAt: { gte: monthStart, lt: monthEnd },
          },
          _sum: { total: true },
        }),
        this.prisma.order.count({
          where: { createdAt: { gte: monthStart, lt: monthEnd } },
        }),
      ]);

      monthlyRevenue.push({
        month: monthStart.toLocaleString('default', { month: 'short' }),
        revenue: revenue._sum.total || 0,
        orders,
      });
    }

    // ============================================
    // ORDERS BY STATUS
    // ============================================
    const ordersByStatus = await this.prisma.order.groupBy({
      by: ['status'],
      _count: true,
    });

    // ============================================
    // TOP RESTAURANTS
    // ============================================
    const topRestaurants = await this.prisma.restaurant.findMany({
      take: 5,
      include: {
        _count: {
          select: { orders: true },
        },
        orders: {
          where: { status: 'DELIVERED' },
          select: { total: true },
        },
      },
      orderBy: { rating: 'desc' },
    });

    const formattedTopRestaurants = topRestaurants.map((r) => ({
      id: r.id,
      name: r.name,
      image: r.image,
      rating: r.rating,
      totalOrders: r._count.orders,
      totalRevenue: r.orders.reduce((sum, o) => sum + o.total, 0),
    }));

    // ============================================
    // TOP CUSTOMERS
    // ============================================
    const topCustomers = await this.prisma.user.findMany({
      take: 20,
      where: {
        orders: { some: {} },
      },
      include: {
        _count: {
          select: { orders: true },
        },
        orders: {
          where: { status: 'DELIVERED' },
          select: { total: true },
        },
      },
    });

    const formattedTopCustomers = topCustomers
      .map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        totalOrders: u._count.orders,
        totalSpent: u.orders.reduce((sum, o) => sum + o.total, 0),
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5);

    // ============================================
    // DERIVED METRICS
    // ============================================
    const totalRevenueValue = totalRevenue._sum.total || 0;
    const avgOrderValue = totalOrders > 0 ? totalRevenueValue / totalOrders : 0;

    const completedOrders =
      ordersByStatus.find((s) => s.status === 'DELIVERED')?._count || 0;
    const completionRate =
      totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;

    // ============================================
    // RETURN DATA
    // ============================================
    return {
      overview: {
        totalRevenue: totalRevenueValue,
        totalOrders,
        totalUsers,
        totalRestaurants,
        avgOrderValue,
        completionRate,
      },
      revenue: {
        today: revenueToday._sum.total || 0,
        thisWeek: revenueThisWeek._sum.total || 0,
        thisMonth: revenueThisMonth._sum.total || 0,
        thisYear: revenueThisYear._sum.total || 0,
      },
      orders: {
        today: ordersToday,
        thisWeek: ordersThisWeek,
        thisMonth: ordersThisMonth,
        pending: ordersPending,
      },
      monthlyRevenue,
      ordersByStatus,
      topRestaurants: formattedTopRestaurants,
      topCustomers: formattedTopCustomers,
    };
  }

  // Add to admin.service.ts

  async getSettings() {
    // For now, return default settings
    // In production, this would come from a settings table
    return {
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
        minOrderAmount: 10.0,
        maxDeliveryDistance: 15,
        estimatedDeliveryTime: 30,
        freeDeliveryThreshold: 50.0,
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
  }

  async updateSettings(section: string, data: any) {
    // In production, save to database
    console.log(`Updating ${section} settings:`, data);
    return { success: true, section, data };
  }
}
