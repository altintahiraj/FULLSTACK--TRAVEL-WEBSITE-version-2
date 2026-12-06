import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

async function bootstrap() {
  const jwtSecret = process.env.JWT_SECRET?.trim();
  if (!jwtSecret || jwtSecret.length < 32 || isPlaceholder(jwtSecret)) {
    console.error('Startup configuration error: set JWT_SECRET in backend/.env to a private random value at least 32 characters long.');
    process.exit(1);
  }
  if (Boolean(process.env.ADMIN_EMAIL) !== Boolean(process.env.ADMIN_PASSWORD)) {
    console.error('Startup configuration error: set both ADMIN_EMAIL and ADMIN_PASSWORD to enable admin account seeding.');
    process.exit(1);
  }
  if (process.env.ADMIN_PASSWORD && (process.env.ADMIN_PASSWORD.length < 12 || isPlaceholder(process.env.ADMIN_PASSWORD))) {
    console.error('Startup configuration error: ADMIN_PASSWORD must be a private value at least 12 characters long.');
    process.exit(1);
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    try {
      const parsedUrl = new URL(databaseUrl);
      if (!['mysql:', 'mysql2:'].includes(parsedUrl.protocol) || !parsedUrl.username || parsedUrl.username.toLowerCase() === 'root' || !parsedUrl.password || parsedUrl.pathname.length < 2) {
        throw new Error('Invalid database URL configuration');
      }
      const databasePassword = decodeURIComponent(parsedUrl.password);
      if (databasePassword.length < 12 || isPlaceholder(databasePassword)) throw new Error('Weak database password');
    } catch {
      console.error('Startup configuration error: DATABASE_URL must include a dedicated non-root MySQL user, a private password of at least 12 characters, and a database name.');
      process.exit(1);
    }
  } else {
    const requiredDatabaseSettings = ['DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_PASSWORD', 'DB_NAME'];
    const missingSettings = requiredDatabaseSettings.filter((key) => {
      const value = process.env[key]?.trim();
      return !value || (key === 'DB_PASSWORD' && (value.length < 12 || isPlaceholder(value))) || (key === 'DB_USERNAME' && value.toLowerCase() === 'root');
    });
    if (missingSettings.length > 0) {
    console.error(`Startup configuration error: set ${missingSettings.join(', ')} in backend/.env. Use a dedicated MySQL user (not root) and a private password of at least 12 characters.`);
      process.exit(1);
    }
    const dbPort = Number(process.env.DB_PORT);
    if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
      console.error('Startup configuration error: DB_PORT must be a valid port number.');
      process.exit(1);
    }
  }

  const app = await NestFactory.create(AppModule);

  const configuredOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const origins = process.env.NODE_ENV === 'production'
    ? configuredOrigins
    : [...new Set([...configuredOrigins, 'http://localhost:5173', 'http://localhost:5174'])];

  app.enableCors({
    origin: origins.length === 1 ? origins[0] : origins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Contact-Secret'],
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  mkdirSync(join(process.cwd(), 'uploads'), { recursive: true });
  app.setGlobalPrefix('api');

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Travel Backend running on http://localhost:${port}`);
}

function isPlaceholder(value: string): boolean {
  return /^(your_|replace_|change[_-]?me|example|placeholder|password$|secret$|changethis$)/i.test(value.trim());
}

bootstrap();
