// backend/src/restaurant/dto/create-restaurant.dto.ts
import {
  IsString,
  IsOptional,
  IsArray,
  IsNumber,
  Min,
  IsEmail,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { RestaurantStatus } from '@prisma/client';

export class CreateRestaurantDto {
  @IsString()
  name: string = '';

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  cuisine?: string[];

  @IsNumber()
  @Min(0)
  @IsOptional()
  deliveryFee?: number;

  @IsString()
  @IsOptional()
  deliveryTime?: string;

  @IsString()
  @IsOptional()
  priceRange?: string;

  @IsString()
  @IsOptional()
  image?: string;

  @IsString()
  @IsOptional()
  bannerImage?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsEnum(RestaurantStatus)
  @IsOptional()
  status?: RestaurantStatus;
}