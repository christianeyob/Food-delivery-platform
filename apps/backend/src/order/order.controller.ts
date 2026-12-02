// backend/src/order/order.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  Session,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Roles } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';

@Controller('api/orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  async create(@Session() session: UserSession, @Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(session.user.id, createOrderDto);
  }

  @Get()
  async findAll(@Session() session: UserSession) {
    return this.orderService.findAll(session.user.id);
  }

  @Get(':id')
  async findOne(@Session() session: UserSession, @Param('id') id: string) {
    return this.orderService.findOne(id, session.user.id);
  }

  @Patch(':id/status')
  @Roles(['ADMIN', 'RESTAURANT'])
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.orderService.updateStatus(id, status as any);
  }

  @Post(':id/cancel')
  async cancel(@Session() session: UserSession, @Param('id') id: string) {
    return this.orderService.cancelOrder(id, session.user.id);
  }

  @Get('restaurant/:restaurantId')
  @Roles(['ADMIN', 'RESTAURANT'])
  async getRestaurantOrders(@Param('restaurantId') restaurantId: string) {
    return this.orderService.getRestaurantOrders(restaurantId);
  }
}