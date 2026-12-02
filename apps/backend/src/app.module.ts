// backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './users/user.module';
import { AuthGuard } from '@thallesp/nestjs-better-auth';
import { RestaurantModule } from './restaurant/restaurant.module';
import { MenuItemModule } from './menu-item/menu-item.module';
import { CartModule } from './cart/cart.module';
import { ReviewModule } from './review/review.module';
import { AdminModule } from './admin/admin.module';
import { AppController } from './app.controller';
import { OrderModule } from './order/orer.module';
import { RestaurantDashboardModule } from './restaurent-dashboard/restaurant-dashboard.module';
import { DriverModule } from './driver/driver.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    AuthModule,
    AdminModule,
    UserModule,
    RestaurantModule,
    MenuItemModule,
    OrderModule, // ✅ Now this works
    CartModule,
    ReviewModule,
    RestaurantDashboardModule,
    DriverModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: 'APP_GUARD',
      useClass: AuthGuard,
    },
  ],
})
export class AppModule {}
