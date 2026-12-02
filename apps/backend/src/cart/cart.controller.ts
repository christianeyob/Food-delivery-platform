// backend/src/cart/cart.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, Session, UseGuards } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import type { UserSession } from '@thallesp/nestjs-better-auth';

@Controller('api/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  async getCart(@Session() session: UserSession) {
    return this.cartService.getCart(session.user.id);
  }

  @Post('add')
  async addToCart(@Session() session: UserSession, @Body() addToCartDto: AddToCartDto) {
    return this.cartService.addToCart(session.user.id, addToCartDto);
  }

  @Patch(':id')
  async updateItem(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body() updateDto: UpdateCartItemDto,
  ) {
    return this.cartService.updateCartItem(id, session.user.id, updateDto);
  }

  @Delete(':id')
  async removeItem(@Session() session: UserSession, @Param('id') id: string) {
    return this.cartService.removeFromCart(id, session.user.id);
  }

  @Delete()
  async clearCart(@Session() session: UserSession) {
    return this.cartService.clearCart(session.user.id);
  }
}