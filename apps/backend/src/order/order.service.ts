// backend/src/order/order.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class OrderService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createOrderDto: CreateOrderDto) {
    const { restaurantId, items, deliveryAddress, specialInstructions, paymentMethod } = createOrderDto;

    // Check if restaurant exists and is active
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId, isActive: true },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found or inactive');
    }

    // Get menu items with prices
    const menuItemIds = items.map(item => item.menuItemId);
    const menuItems = await this.prisma.menuItem.findMany({
      where: {
        id: { in: menuItemIds },
        isAvailable: true,
      },
    });

    if (menuItems.length !== items.length) {
      throw new BadRequestException('Some menu items are not available');
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = items.map(item => {
      const menuItem = menuItems.find(m => m.id === item.menuItemId);
      const price = menuItem!.price;
      subtotal += price * item.quantity;
      return {
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: price,
        itemName: menuItem!.name,
        specialInstructions: item.specialInstructions,
      };
    });

    const deliveryFee = restaurant.deliveryFee || 0;
    const tax = subtotal * 0.08875; // NYC tax rate
    const total = subtotal + deliveryFee + tax;

    // Generate order number
    const orderNumber = `ORD-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 1000)}`;

    // Get user address if not provided
    let finalAddress = deliveryAddress;
    if (!finalAddress) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          addresses: {
            where: { isDefault: true },
            take: 1,
          },
        },
      });

      if (user!.addresses.length > 0) {
        const addr = user!.addresses[0];
        finalAddress = `${addr.addressLine1}, ${addr.city}, ${addr.postalCode}`;
      }
    }

    // Create order with transaction
    return this.prisma.$transaction(async (tx) => {
      // Create the order
      const order = await tx.order.create({
        data: {
          orderNumber,
          status: OrderStatus.PENDING,
          subtotal,
          deliveryFee,
          tax,
          total,
          deliveryAddress: finalAddress ? { address: finalAddress } : undefined,
          specialInstructions,
          paymentMethod: paymentMethod || 'card',
          paymentStatus: PaymentStatus.PENDING,
          userId,
          restaurantId,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              menuItem: true,
            },
          },
          restaurant: true,
        },
      });

      // Clear user's cart for these items if they exist
      await tx.cartItem.deleteMany({
        where: {
          userId,
          menuItemId: { in: menuItemIds },
        },
      });

      return order;
    });
  }

  async findAll(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(orderId: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        restaurant: true,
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

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Check if user owns this order or is admin
    if (order.userId !== userId) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });

      if (user?.role !== 'ADMIN') {
        throw new NotFoundException('Order not found');
      }
    }

    return order;
  }

  async updateStatus(orderId: string, status: OrderStatus) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        restaurant: true,
      },
    });
  }

  async cancelOrder(orderId: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new BadRequestException('You can only cancel your own orders');
    }

    if (order.status !== 'PENDING' && order.status !== 'CONFIRMED') {
      throw new BadRequestException(`Cannot cancel order with status ${order.status}`);
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CANCELLED },
    });
  }

  async getRestaurantOrders(restaurantId: string) {
    return this.prisma.order.findMany({
      where: { restaurantId },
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
}