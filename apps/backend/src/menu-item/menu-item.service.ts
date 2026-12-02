
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';

@Injectable()
export class MenuItemService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateMenuItemDto) {
    // Check if restaurant exists
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: data.restaurantId },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${data.restaurantId} not found`);
    }

    return this.prisma.menuItem.create({ data });
  }

  async findByRestaurant(restaurantId: string) {
    return this.prisma.menuItem.findMany({
      where: { 
        restaurantId,
        isAvailable: true 
      },
      orderBy: [{ category: 'asc' }, { isPopular: 'desc' }],
    });
  }

  async findOne(id: string) {
    const menuItem = await this.prisma.menuItem.findUnique({
      where: { id },
      include: { restaurant: true },
    });

    if (!menuItem) {
      throw new NotFoundException(`Menu item with ID ${id} not found`);
    }

    return menuItem;
  }

  async update(id: string, data: UpdateMenuItemDto) {
    await this.findOne(id); // Check if exists

    return this.prisma.menuItem.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Check if exists

    // Soft delete - just mark as unavailable
    return this.prisma.menuItem.update({
      where: { id },
      data: { isAvailable: false },
    });
  }

  async findByCategory(restaurantId: string, category: string) {
    return this.prisma.menuItem.findMany({
      where: {
        restaurantId,
        category,
        isAvailable: true,
      },
    });
  }
}
