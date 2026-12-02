// backend/src/auth/auth.config.ts
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaClient } from '@prisma/client';

/**
 * Builds a Better Auth instance from a Prisma client.
 *
 * Accepts the BASE `PrismaClient` type (not the NestJS `PrismaService`
 * subclass) so the same factory can be used from:
 *   - `auth.module.ts`  → passes PrismaService (subclass — assignable ✅)
 *   - `prisma/seed.ts`  → passes PrismaClient (base — exact match ✅)
 */
export const createAuthConfig = (prisma: PrismaClient) => {
  return betterAuth({
    database: prismaAdapter(prisma, {
      provider: 'postgresql',
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60, // 5 minutes
      },
    },
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'CUSTOMER',
        },
        isActive: {
          type: 'boolean',
          required: false,
          defaultValue: true,
        },
        phone: {
          type: 'string',
          required: false,
        },
        addressLine1: {
          type: 'string',
          required: false,
        },
        addressLine2: {
          type: 'string',
          required: false,
        },
        city: {
          type: 'string',
          required: false,
        },
        postalCode: {
          type: 'string',
          required: false,
        },
      },
    },
    trustedOrigins: ['http://localhost:3001'],
  });
};

export type Auth = ReturnType<typeof createAuthConfig>;
