// backend/src/cart/cart.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async getCart(userId: string) {
    const cartItems = await this.prisma.cartItem.findMany({
      where: { userId },
      include: {
        menuItem: {
          include: {
            restaurant: {
              select: {
                id: true,
                name: true,
                deliveryFee: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate totals
    let subtotal = 0;
    const items = cartItems.map(item => {
      const price = item.menuItem.price;
      const total = price * item.quantity;
      subtotal += total;
      return {
        ...item,
        totalPrice: total,
      };
    });

    // Get unique restaurants in cart
    const restaurantIds = [...new Set(items.map(item => item.menuItem.restaurantId))];
    const deliveryFee = restaurantIds.length > 0 ? 2.99 : 0; // Simplified

    return {
      items,
      summary: {
        subtotal,
        deliveryFee,
        tax: subtotal * 0.08875,
        total: subtotal + deliveryFee + (subtotal * 0.08875),
        restaurantCount: restaurantIds.length,
      },
    };
  }

  async addToCart(userId: string, addToCartDto: AddToCartDto) {
    const { menuItemId, quantity, specialInstructions } = addToCartDto;

    // Check if menu item exists and is available
    const menuItem = await this.prisma.menuItem.findUnique({
      where: { id: menuItemId, isAvailable: true },
    });

    if (!menuItem) {
      throw new NotFoundException('Menu item not found or unavailable');
    }

    // Check if item already in cart
    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        userId_menuItemId: {
          userId,
          menuItemId,
        },
      },
    });

    if (existingItem) {
      // Update quantity
      return this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: existingItem.quantity + quantity,
          specialInstructions: specialInstructions || existingItem.specialInstructions,
        },
        include: {
          menuItem: true,
        },
      });
    }

    // Create new cart item
    return this.prisma.cartItem.create({
      data: {
        userId,
        menuItemId,
        quantity,
        specialInstructions,
      },
      include: {
        menuItem: true,
      },
    });
  }

  async updateCartItem(itemId: string, userId: string, updateDto: UpdateCartItemDto) {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
    });

    if (!cartItem || cartItem.userId !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    if (updateDto.quantity && updateDto.quantity <= 0) {
      // Remove item if quantity is 0 or less
      return this.removeFromCart(itemId, userId);
    }

    return this.prisma.cartItem.update({
      where: { id: itemId },
      data: updateDto,
      include: {
        menuItem: true,
      },
    });
  }

  async removeFromCart(itemId: string, userId: string) {
    const cartItem = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
    });

    if (!cartItem || cartItem.userId !== userId) {
      throw new NotFoundException('Cart item not found');
    }

    await this.prisma.cartItem.delete({
      where: { id: itemId },
    });

    return { message: 'Item removed from cart' };
  }

  async clearCart(userId: string) {
    await this.prisma.cartItem.deleteMany({
      where: { userId },
    });

    return { message: 'Cart cleared successfully' };
  }
}