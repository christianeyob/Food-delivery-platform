// backend/src/review/review.controller.ts
import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Session,
  UseGuards,
  ValidationPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { Roles } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';

@Controller('api/reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Session() session: UserSession,
    @Body(new ValidationPipe()) createReviewDto: CreateReviewDto,
  ) {
    return this.reviewService.create(session.user.id, createReviewDto);
  }

  @Get('restaurant/:restaurantId')
  async getRestaurantReviews(@Param('restaurantId') restaurantId: string) {
    return this.reviewService.getRestaurantReviews(restaurantId);
  }

  @Get('order/:orderId')
  async getReviewByOrder(
    @Session() session: UserSession,
    @Param('orderId') orderId: string,
  ) {
    return this.reviewService.getReviewByOrder(orderId, session.user.id);
  }

  @Delete(':id')
  async deleteReview(
    @Session() session: UserSession,
    @Param('id') id: string,
  ) {
    return this.reviewService.deleteReview(id, session.user.id);
  }
}