// backend/src/restaurant/restaurant.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { RestaurantService } from './restaurant.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { AllowAnonymous, Roles, Session } from '@thallesp/nestjs-better-auth';

@Controller('api/restaurants')
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  /**
   * Create a restaurant.
   * - ADMIN: must pass `ownerId` in the body (or it will fail validation)
   * - RESTAURANT role: ownerId is auto-derived from the session
   */
  @Post()
  @Roles(['ADMIN', 'RESTAURANT'])
  async create(
    @Body() dto: CreateRestaurantDto & { ownerId?: string },
    @Session() session: { user: { id: string; role: string } },
  ) {
    const isAdmin = session.user.role === 'ADMIN';
    const isOwner = session.user.role === 'RESTAURANT';

    // Admin must supply ownerId explicitly
    if (isAdmin && !dto.ownerId) {
      throw new BadRequestException('Admin must provide ownerId when creating a restaurant');
    }

    // Owner uses their own id
    const ownerId = isAdmin ? dto.ownerId! : session.user.id;

    // A restaurant owner cannot already own another restaurant
    if (isOwner) {
      const existing = await this.restaurantService.findByOwnerId(session.user.id);
      if (existing) {
        throw new BadRequestException('You already own a restaurant');
      }
    }

    return this.restaurantService.create(dto, ownerId);
  }

  @Get()
  @AllowAnonymous()
  async findAll() {
    return this.restaurantService.findAll();
  }

  @Get('search')
  @AllowAnonymous()
  async search(@Query('q') query: string) {
    if (!query) return [];
    return this.restaurantService.search(query);
  }

  @Get(':id')
  @AllowAnonymous()
  async findOne(@Param('id') id: string) {
    return this.restaurantService.findOne(id);
  }

  @Patch(':id')
  @Roles(['ADMIN', 'RESTAURANT'])
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateRestaurantDto,
    @Session() session: { user: { id: string; role: string } },
  ) {
    // Owners can only update their own restaurant
    if (session.user.role === 'RESTAURANT') {
      const own = await this.restaurantService.findByOwnerId(session.user.id);
      if (!own || own.id !== id) {
        throw new BadRequestException('You can only update your own restaurant');
      }
    }
    return this.restaurantService.update(id, dto);
  }

  @Delete(':id')
  @Roles(['ADMIN'])
  async remove(@Param('id') id: string) {
    return this.restaurantService.remove(id);
  }
}