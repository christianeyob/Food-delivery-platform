// backend/src/cart/dto/add-to-cart.dto.ts
import { IsString, IsNumber, Min, IsOptional, Max } from 'class-validator';

export class AddToCartDto {
  @IsString()
  menuItemId!: string;

  @IsNumber()
  @Min(1)
  @Max(99)
  quantity!: number;

  @IsOptional()
  @IsString()
  specialInstructions?: string;
}