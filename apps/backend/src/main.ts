import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common'; // ✅ Import ValidationPipe

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false, // Critical for Better Auth
  });
  // ✅ Add global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  // Get config service
  const configService = app.get(ConfigService);
  // Configure CORS
  // backend/src/main.ts
  app.enableCors({
    origin: ['http://localhost:3001'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie', 'Origin'],
  });
  const port: number = configService.get<number>('PORT') ?? 3000;
  await app.listen(port);
  console.log(`🚀 Backend running on http://localhost:${port}`);
}
void bootstrap();
