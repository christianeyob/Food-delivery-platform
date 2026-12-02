// backend/src/restaurant-dashboard/restaurant-dashboard.controller.ts
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Session,
} from '@nestjs/common';
import { RestaurantDashboardService } from './restaurant-dashboard.service';
import { Roles } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { OrderStatus } from '@prisma/client';

@Controller('api/restaurant-dashboard')
@Roles(['RESTAURANT', 'ADMIN'])
export class RestaurantDashboardController {
  constructor(private readonly service: RestaurantDashboardService) {}

  // ============================================
  // RESTAURANT INFO
  // ============================================

  @Get('my-restaurant')
  async getMyRestaurant(@Session() session: UserSession) {
    return this.service.getMyRestaurant(session.user.id);
  }

  @Get('dashboard')
  async getDashboardStats(@Session() session: UserSession) {
    return this.service.getDashboardStats(session.user.id);
  }

  // ============================================
  // ORDERS
  // ============================================

  @Get('orders')
  async getOrders(
    @Session() session: UserSession,
    @Query('status') status?: OrderStatus,
  ) {
    return this.service.getOrders(session.user.id, status);
  }

  @Patch('orders/:id/status')
  async updateOrderStatus(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body('status') status: OrderStatus,
  ) {
    return this.service.updateOrderStatus(session.user.id, id, status);
  }

  // ============================================
  // MENU ITEMS
  // ============================================

  @Get('menu')
  async getMenuItems(@Session() session: UserSession) {
    return this.service.getMenuItems(session.user.id);
  }

  @Post('menu')
  async createMenuItem(@Session() session: UserSession, @Body() data: any) {
    return this.service.createMenuItem(session.user.id, data);
  }

  @Patch('menu/:id')
  async updateMenuItem(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body() data: any,
  ) {
    return this.service.updateMenuItem(session.user.id, id, data);
  }

  @Delete('menu/:id')
  async deleteMenuItem(
    @Session() session: UserSession,
    @Param('id') id: string,
  ) {
    return this.service.deleteMenuItem(session.user.id, id);
  }

  // ============================================
  // RESTAURANT SETTINGS
  // ============================================

  @Patch('settings')
  async updateRestaurant(@Session() session: UserSession, @Body() data: any) {
    return this.service.updateRestaurant(session.user.id, data);
  }

  @Patch('toggle-open')
  async toggleOpen(@Session() session: UserSession) {
    return this.service.toggleOpen(session.user.id);
  }

  // ============================================
  // ANALYTICS
  // ============================================

  @Get('analytics')
  async getAnalytics(
    @Session() session: UserSession,
    @Query('days') days?: string,
  ) {
    return this.service.getAnalytics(
      session.user.id,
      days ? parseInt(days) : 30,
    );
  }
}
