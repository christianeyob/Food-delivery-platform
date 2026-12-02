// backend/src/restaurant/restaurant.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

@Injectable()
export class RestaurantService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateRestaurantDto, ownerId: string) {
    return this.prisma.restaurant.create({
      data: {
        name: data.name,
        description: data.description,
        cuisine: data.cuisine || [],
        deliveryFee: data.deliveryFee ?? 2.99,
        deliveryTime: data.deliveryTime || '25-35 min',
        priceRange: data.priceRange || '$$',
        image: data.image,
        bannerImage: data.bannerImage,
        address: data.address,
        phone: data.phone,
        email: data.email,
        isActive: data.isActive ?? true,
        status: data.status, // undefined → schema default PENDING
        ownerId,
      },
    });
  }

  async findAll() {
    return this.prisma.restaurant.findMany({
      where: { isActive: true, status: 'APPROVED' }, // ✅ only approved restaurants
      include: {
        menuItems: {
          take: 4,
          where: { isAvailable: true },
          orderBy: { isPopular: 'desc' },
        },
        _count: { select: { reviews: true, orders: true } },
      },
      orderBy: { rating: 'desc' },
    });
  }

  async findOne(id: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id },
      include: {
        menuItems: {
          where: { isAvailable: true },
          orderBy: [{ category: 'asc' }, { isPopular: 'desc' }],
        },
        _count: { select: { reviews: true, orders: true } },
      },
    });
    if (!restaurant) {
      throw new NotFoundException(`Restaurant with ID ${id} not found`);
    }
    return restaurant;
  }

  /** ✅ NEW — used by the controller to check ownership */
  async findByOwnerId(ownerId: string) {
    return this.prisma.restaurant.findFirst({ where: { ownerId } });
  }

  async update(id: string, data: UpdateRestaurantDto) {
    await this.findOne(id);
    return this.prisma.restaurant.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.restaurant.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async search(query: string) {
    if (!query) return [];
    return this.prisma.restaurant.findMany({
      where: {
        AND: [
          { isActive: true },
          { status: 'APPROVED' },
          {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { cuisine: { has: query } },
              { description: { contains: query, mode: 'insensitive' } },
            ],
          },
        ],
      },
      take: 10,
      include: {
        menuItems: { take: 4, where: { isAvailable: true } },
        _count: { select: { reviews: true } },
      },
    });
  }
}