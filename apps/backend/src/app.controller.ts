// backend/src/app.controller.ts
import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@Controller()
export class AppController {
  constructor(private configService: ConfigService) {}

  @Get()
  @AllowAnonymous()
  getHello(): string {
    return '🍽️ Food Delivery API is running!';
  }

  @Get('health')
  @AllowAnonymous()
  getHealth() {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: this.configService.get('NODE_ENV') || 'development',
      version: '1.0.0',
    };
  }
}