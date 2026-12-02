import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { PrismaService } from '../database/prisma.service';

type RequestWithSession = Request & {
  session?: UserSession;
};

@Injectable()
export class AdminRoleGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithSession>();

    const session = request.session;

    if (!session?.user?.id) {
      throw new UnauthorizedException('Authentication required');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.isActive) {
      throw new ForbiddenException('User account is inactive');
    }

    console.log('[AdminRoleGuard] User authorization:', {
      id: user.id,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    });

    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}
