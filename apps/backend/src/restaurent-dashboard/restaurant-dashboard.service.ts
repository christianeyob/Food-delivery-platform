/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// backend/src/restaurant-dashboard/restaurant-dashboard.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class RestaurantDashboardService {
  constructor(private prisma: PrismaService) {}

  // ============================================
  // GET MY RESTAURANT
  // ============================================

  async getMyRestaurant(userId: string) {
    const restaurant = await this.prisma.restaurant.findFirst({
      where: { ownerId: userId },
      include: {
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
      throw new NotFoundException('You do not have a restaurant');
    }

    return restaurant;
  }

  // ============================================
  // DASHBOARD STATS
  // ============================================

  async getDashboardStats(userId: string) {
    const restaurant = await this.getMyRestaurant(userId);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      todayOrders,
      pendingOrders,
      totalRevenue,
      todayRevenue,
      avgRating,
      recentOrders,
      topMenuItems,
    ] = await Promise.all([
      this.prisma.order.count({
        where: { restaurantId: restaurant.id },
      }),
      this.prisma.order.count({
        where: {
          restaurantId: restaurant.id,
          createdAt: { gte: today },
        },
      }),
      this.prisma.order.count({
        where: {
          restaurantId: restaurant.id,
          status: { in: ['PENDING', 'CONFIRMED', 'PREPARING'] },
        },
      }),
      this.prisma.order.aggregate({
        where: {
          restaurantId: restaurant.id,
          status: 'DELIVERED',
        },
        _sum: { total: true },
      }),
      this.prisma.order.aggregate({
        where: {
          restaurantId: restaurant.id,
          status: 'DELIVERED',
          deliveredAt: { gte: today },
        },
        _sum: { total: true },
      }),
      this.prisma.review.aggregate({
        where: { restaurantId: restaurant.id },
        _avg: { rating: true },
      }),
      this.prisma.order.findMany({
        where: { restaurantId: restaurant.id },
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { name: true, email: true },
          },
          items: true,
        },
      }),
      this.prisma.orderItem.groupBy({
        by: ['menuItemId'],
        where: {
          order: { restaurantId: restaurant.id },
        },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

    return {
      restaurant,
      stats: {
        totalOrders,
        todayOrders,
        pendingOrders,
        totalRevenue: totalRevenue._sum.total || 0,
        todayRevenue: todayRevenue._sum.total || 0,
        avgRating: avgRating._avg.rating || 0,
      },
      recentOrders,
      topMenuItems,
    };
  }

  // ============================================
  // ORDERS MANAGEMENT
  // ============================================

  async getOrders(userId: string, status?: OrderStatus) {
    const restaurant = await this.getMyRestaurant(userId);

    const where: any = { restaurantId: restaurant.id };
    if (status) {
      where.status = status;
    }

    return this.prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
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

  async updateOrderStatus(
    userId: string,
    orderId: string,
    status: OrderStatus,
  ) {
    const restaurant = await this.getMyRestaurant(userId);

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.restaurantId !== restaurant.id) {
      throw new ForbiddenException(
        'This order does not belong to your restaurant',
      );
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
            phone: true,
          },
        },
        items: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    return updatedOrder;
  }

  // ============================================
  // MENU MANAGEMENT
  // ============================================

  async getMenuItems(userId: string) {
    const restaurant = await this.getMyRestaurant(userId);

    return this.prisma.menuItem.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
  }

  async createMenuItem(userId: string, data: any) {
    const restaurant = await this.getMyRestaurant(userId);

    return this.prisma.menuItem.create({
      data: {
        ...data,
        restaurantId: restaurant.id,
      },
    });
  }

  async updateMenuItem(userId: string, itemId: string, data: any) {
    const restaurant = await this.getMyRestaurant(userId);

    const item = await this.prisma.menuItem.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      throw new NotFoundException('Menu item not found');
    }

    if (item.restaurantId !== restaurant.id) {
      throw new ForbiddenException(
        'This item does not belong to your restaurant',
      );
    }

    return this.prisma.menuItem.update({
      where: { id: itemId },
      data,
    });
  }

  async deleteMenuItem(userId: string, itemId: string) {
    const restaurant = await this.getMyRestaurant(userId);

    const item = await this.prisma.menuItem.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      throw new NotFoundException('Menu item not found');
    }

    if (item.restaurantId !== restaurant.id) {
      throw new ForbiddenException(
        'This item does not belong to your restaurant',
      );
    }

    await this.prisma.menuItem.delete({
      where: { id: itemId },
    });

    return { message: 'Menu item deleted' };
  }

  // ============================================
  // RESTAURANT SETTINGS
  // ============================================

  async updateRestaurant(userId: string, data: any) {
    const restaurant = await this.getMyRestaurant(userId);

    return this.prisma.restaurant.update({
      where: { id: restaurant.id },
      data,
    });
  }

  async toggleOpen(userId: string) {
    const restaurant = await this.getMyRestaurant(userId);

    return this.prisma.restaurant.update({
      where: { id: restaurant.id },
      data: { isActive: !restaurant.isActive },
    });
  }

  // ============================================
  // ANALYTICS
  // ============================================

  async getAnalytics(userId: string, days: number = 30) {
    const restaurant = await this.getMyRestaurant(userId);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [orders, revenue, topItems, ordersByStatus] = await Promise.all([
      this.prisma.order.count({
        where: {
          restaurantId: restaurant.id,
          createdAt: { gte: startDate },
        },
      }),
      this.prisma.order.aggregate({
        where: {
          restaurantId: restaurant.id,
          status: 'DELIVERED',
          deliveredAt: { gte: startDate },
        },
        _sum: { total: true },
      }),
      this.prisma.orderItem.groupBy({
        by: ['menuItemId'],
        where: {
          order: {
            restaurantId: restaurant.id,
            createdAt: { gte: startDate },
          },
        },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 10,
      }),
      this.prisma.order.groupBy({
        by: ['status'],
        where: {
          restaurantId: restaurant.id,
          createdAt: { gte: startDate },
        },
        _count: true,
      }),
    ]);

    // Get menu item details for top items
    const menuItemIds = topItems.map((item) => item.menuItemId);
    const menuItems = await this.prisma.menuItem.findMany({
      where: { id: { in: menuItemIds } },
      select: { id: true, name: true, price: true, image: true },
    });

    const topItemsWithDetails = topItems.map((item) => {
      const menuItem = menuItems.find((m) => m.id === item.menuItemId);
      return {
        ...item,
        menuItem,
      };
    });

    return {
      summary: {
        totalOrders: orders,
        totalRevenue: revenue._sum.total || 0,
        avgOrderValue: orders > 0 ? (revenue._sum.total || 0) / orders : 0,
      },
      topItems: topItemsWithDetails,
      ordersByStatus,
    };
  }
}
