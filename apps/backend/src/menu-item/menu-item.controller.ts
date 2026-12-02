
import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { MenuItemService } from './menu-item.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { AllowAnonymous, Roles } from '@thallesp/nestjs-better-auth';

@Controller('api/menu-items')
export class MenuItemController {
  constructor(private readonly menuItemService: MenuItemService) {}

  @Post()
  @Roles(['ADMIN', 'RESTAURANT'])
  async create(@Body() createMenuItemDto: CreateMenuItemDto) {
    return this.menuItemService.create(createMenuItemDto);
  }

  @Get('restaurant/:restaurantId')
  @AllowAnonymous()
  async findByRestaurant(@Param('restaurantId') restaurantId: string) {
    return this.menuItemService.findByRestaurant(restaurantId);
  }

  @Get(':id')
  @AllowAnonymous()
  async findOne(@Param('id') id: string) {
    return this.menuItemService.findOne(id);
  }

  @Get('category/:restaurantId')
  @AllowAnonymous()
  async findByCategory(
    @Param('restaurantId') restaurantId: string,
    @Query('category') category: string,
  ) {
    return this.menuItemService.findByCategory(restaurantId, category);
  }

  @Patch(':id')
  @Roles(['ADMIN', 'RESTAURANT'])
  async update(@Param('id') id: string, @Body() updateMenuItemDto: UpdateMenuItemDto) {
    return this.menuItemService.update(id, updateMenuItemDto);
  }

  @Delete(':id')
  @Roles(['ADMIN', 'RESTAURANT'])
  async remove(@Param('id') id: string) {
    return this.menuItemService.remove(id);
  }
}
