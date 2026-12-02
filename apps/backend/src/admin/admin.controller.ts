// backend/src/admin/admin.controller.ts
import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { AdminRoleGuard } from '../auth/admin-role.guard';

@Controller('api/admin')
@UseGuards(AdminRoleGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ============================================
  // DASHBOARD
  // ============================================

  @Get('dashboard')
  async getDashboardStats(@Session() session: UserSession) {
    return this.adminService.getDashboardStats();
  }

  @Get('analytics')
  async getAnalytics(@Session() session: UserSession) {
    return this.adminService.getAnalytics();
  }

  // ============================================
  // USER MANAGEMENT
  // ============================================

  @Get('users')
  async getAllUsers(@Session() session: UserSession) {
    return this.adminService.getAllUsers();
  }

  @Get('users/:id')
  async getUserById(@Param('id') id: string, @Session() session: UserSession) {
    return this.adminService.getUserById(id);
  }

  @Patch('users/:id/role')
  async updateUserRole(
    @Param('id') id: string,
    @Body('role') role: string,
    @Session() session: UserSession,
  ) {
    return this.adminService.updateUserRole(id, role);
  }

  @Patch('users/:id/toggle-status')
  async toggleUserStatus(
    @Param('id') id: string,
    @Session() session: UserSession,
  ) {
    return this.adminService.toggleUserStatus(id);
  }

  @Delete('users/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteUser(@Param('id') id: string) {
    await this.adminService.deleteUser(id);
  }

  // ============================================
  // ORDER MANAGEMENT
  // ============================================

  @Get('orders')
  async getAllOrders() {
    return this.adminService.getAllOrders();
  }

  @Get('orders/:id')
  async getOrderById(@Param('id') id: string) {
    return this.adminService.getOrderById(id);
  }

  @Patch('orders/:id/status')
  async updateOrderStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @Session() session: UserSession,
  ) {
    return this.adminService.updateOrderStatus(id, status as any);
  }

  // ============================================
  // RESTAURANT MANAGEMENT
  // ============================================

  @Get('restaurants')
  async getAllRestaurants(@Session() session: UserSession) {
    return this.adminService.getAllRestaurants();
  }

  @Get('restaurants/:id')
  async getRestaurantById(
    @Param('id') id: string,
    @Session() session: UserSession,
  ) {
    return this.adminService.getRestaurantById(id);
  }

  @Patch('restaurants/:id/toggle-status')
  async toggleRestaurantStatus(
    @Param('id') id: string,
    @Session() session: UserSession,
  ) {
    return this.adminService.toggleRestaurantStatus(id);
  }

  @Delete('restaurants/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRestaurant(
    @Param('id') id: string,
    @Session() session: UserSession,
  ) {
    await this.adminService.deleteRestaurant(id);
  }

  @Get('settings')
  async getSettings() {
    return this.adminService.getSettings();
  }

  @Patch('settings')
  async updateSettings(@Body() body: { section: string; data: any }) {
    return this.adminService.updateSettings(body.section, body.data);
  }
}
