// backend/src/auth/auth.module.ts
import { Module, Global } from '@nestjs/common';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { PrismaService } from '../database/prisma.service';
import { createAuthConfig } from './auth.config';

@Global()
@Module({
  imports: [
    BetterAuthModule.forRootAsync({
      inject: [PrismaService],
      useFactory: (prismaService: PrismaService) => {
        const auth = createAuthConfig(prismaService);
        return { auth };
      },
    }),
  ],
  exports: [BetterAuthModule],
})
export class AuthModule {}