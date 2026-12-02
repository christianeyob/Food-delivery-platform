// apps/backend/src/driver/driver.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class DriverService {
  constructor(private prisma: PrismaService) {}

  // ============================================
  // DRIVER STATUS (ONLINE/OFFLINE)
  // ============================================

  async toggleStatus(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive }, // Using isActive as the "Online" toggle for drivers
      select: { id: true, isActive: true },
    });
  }

  // ============================================
  // AVAILABLE ORDERS (READY for pickup)
  // ============================================

  async getAvailableOrders() {
    return this.prisma.order.findMany({
      where: {
        status: 'READY', // Only orders ready for pickup
        driverId: null, // Not yet assigned to any driver
      },
      include: {
        restaurant: { select: { name: true, address: true, phone: true } },
        user: { select: { name: true, phone: true } },
        items: true,
      },
      orderBy: { createdAt: 'asc' }, // Oldest first (FIFO)
    });
  }

  // ============================================
  // ACCEPT ORDER
  // ============================================

  async acceptOrder(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.driverId)
      throw new ForbiddenException('Order already assigned to a driver');
    if (order.status !== 'READY')
      throw new ForbiddenException('Order is not ready for pickup');

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        driverId: userId,
        status: 'OUT_FOR_DELIVERY',
      },
      include: {
        restaurant: true,
        user: true,
      },
    });
  }

  // ============================================
  // MY DELIVERIES (Active Orders)
  // ============================================

  async getMyDeliveries(userId: string) {
    return this.prisma.order.findMany({
      where: {
        driverId: userId,
        status: { in: ['OUT_FOR_DELIVERY', 'DELIVERED'] },
      },
      include: {
        restaurant: { select: { name: true, address: true } },
        user: { select: { name: true, phone: true } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ============================================
  // UPDATE DELIVERY STATUS
  // ============================================

  async updateDeliveryStatus(
    userId: string,
    orderId: string,
    status: OrderStatus,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.driverId !== userId)
      throw new ForbiddenException('This order is not assigned to you');

    const validStatuses: OrderStatus[] = ['OUT_FOR_DELIVERY', 'DELIVERED'];
    if (!validStatuses.includes(status)) {
      throw new ForbiddenException('Invalid status update for driver');
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        ...(status === 'DELIVERED' && { deliveredAt: new Date() }),
      },
    });

    return updatedOrder;
  }
}
