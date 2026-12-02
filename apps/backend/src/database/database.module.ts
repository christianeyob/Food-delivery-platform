
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { EOF } from 'dns/promises';

@Global() // Makes PrismaService available everywhere without importing
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // Export so other modules can use it
})
export class DatabaseModule {}
