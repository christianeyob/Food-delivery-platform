
import { IsString, IsNumber, IsOptional, IsBoolean, Min, IsInt, Max } from 'class-validator';

export class CreateMenuItemDto {
  @IsString()
  name: string = '';

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @Min(0)
  price: number = 0;

  @IsString()
  category: string = '';

  @IsString()
  restaurantId: string = '';

  @IsString()
  @IsOptional()
  image?: string;

  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;

  @IsInt()
  @Min(0)
  @IsOptional()
  preparationTime?: number;

  @IsInt()
  @Min(0)
  @Max(3)
  @IsOptional()
  spicyLevel?: number;

  @IsBoolean()
  @IsOptional()
  isVegetarian?: boolean;

  @IsBoolean()
  @IsOptional()
  isPopular?: boolean;
}
