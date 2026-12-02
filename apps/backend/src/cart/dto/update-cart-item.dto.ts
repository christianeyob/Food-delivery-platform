// backend/src/cart/dto/update-cart-item.dto.ts
import { IsOptional, IsNumber, Min, IsString } from 'class-validator';

export class UpdateCartItemDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsString()
  specialInstructions?: string;
}