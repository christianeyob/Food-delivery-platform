// backend/src/review/review.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createReviewDto: CreateReviewDto) {
    const { orderId, restaurantId, rating, comment } = createReviewDto;

    // Check if order exists and belongs to user
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new BadRequestException('You can only review your own orders');
    }

    if (order.status !== 'DELIVERED') {
      throw new BadRequestException('Order must be delivered before reviewing');
    }

    // Check if review already exists
    const existingReview = await this.prisma.review.findUnique({
      where: { orderId },
    });

    if (existingReview) {
      throw new BadRequestException('Order already reviewed');
    }

    // Create review
    const review = await this.prisma.review.create({
      data: {
        rating,
        comment,
        orderId,
        customerId: userId,
        restaurantId,
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    // Update restaurant average rating
    await this.updateRestaurantRating(restaurantId);

    return review;
  }

  async updateRestaurantRating(restaurantId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { restaurantId },
      select: { rating: true },
    });

    if (reviews.length === 0) return;

    const averageRating = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

    await this.prisma.restaurant.update({
      where: { id: restaurantId },
      data: { rating: averageRating },
    });
  }

  async getRestaurantReviews(restaurantId: string) {
    try {
      // Check if restaurant exists
      const restaurant = await this.prisma.restaurant.findUnique({
        where: { id: restaurantId },
      });

      if (!restaurant) {
        throw new NotFoundException('Restaurant not found');
      }

      const reviews = await this.prisma.review.findMany({
        where: { restaurantId },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          order: {
            select: {
              id: true,
              orderNumber: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return reviews;
    } catch (error) {
      console.error('Error getting restaurant reviews:', error);
      return []; // ✅ Return empty array on error
    }
  }

  async getReviewByOrder(orderId: string, userId: string) {
    try {
      const review = await this.prisma.review.findUnique({
        where: { orderId },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
      });

      if (!review) {
        throw new NotFoundException('Review not found');
      }

      // Check if user owns the review or is admin
      if (review.customerId !== userId) {
        const user = await this.prisma.user.findUnique({
          where: { id: userId },
          select: { role: true },
        });

        if (user?.role !== 'ADMIN') {
          throw new BadRequestException('You can only view your own reviews');
        }
      }

      return review;
    } catch (error) {
      console.error('Error getting review by order:', error);
      throw error;
    }
  }

  async deleteReview(reviewId: string, userId: string) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.customerId !== userId) {
      throw new BadRequestException('You can only delete your own reviews');
    }

    await this.prisma.review.delete({
      where: { id: reviewId },
    });

    // Update restaurant rating
    await this.updateRestaurantRating(review.restaurantId);

    return { message: 'Review deleted successfully' };
  }
}