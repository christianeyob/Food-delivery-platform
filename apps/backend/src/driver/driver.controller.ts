// apps/backend/src/driver/driver.controller.ts
import { Controller, Get, Patch, Param, Body, Session } from '@nestjs/common';
import { DriverService } from './driver.service';
import { Roles } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { OrderStatus } from '@prisma/client';

@Controller('api/driver')
@Roles(['DRIVER'])
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  // ✅ Toggle Online/Offline
  @Patch('status')
  async toggleStatus(@Session() session: UserSession) {
    return this.driverService.toggleStatus(session.user.id);
  }

  // ✅ Get Available Orders
  @Get('available')
  async getAvailableOrders() {
    return this.driverService.getAvailableOrders();
  }

  // ✅ Accept Order
  @Patch('accept/:id')
  async acceptOrder(@Session() session: UserSession, @Param('id') id: string) {
    return this.driverService.acceptOrder(session.user.id, id);
  }

  // ✅ Get My Deliveries
  @Get('deliveries')
  async getMyDeliveries(@Session() session: UserSession) {
    return this.driverService.getMyDeliveries(session.user.id);
  }

  // ✅ Update Delivery Status
  @Patch('deliveries/:id/status')
  async updateDeliveryStatus(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body('status') status: OrderStatus,
  ) {
    return this.driverService.updateDeliveryStatus(session.user.id, id, status);
  }
}
