import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { mkdirSync } from 'fs';
import { join } from 'path';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Enable CORS for specific origins
  app.enableCors({
    origin: [
      'https://ricqcodes.dev',
      'https://www.ricqcodes.dev',
      'https://admin.ricqcodes.dev',
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:5174',
    ],
    credentials: true,
  });

  // Behind nginx on a private network: take the client address from X-Forwarded-For when Cloudflare's header is absent.
  app.set('trust proxy', 'loopback, uniquelocal');
  configureApp(app);

  const uploadsDir = process.env.UPLOADS_DIR || 'uploads';
  const uploadsPath = uploadsDir.startsWith('/')
    ? uploadsDir
    : join(process.cwd(), uploadsDir);
  mkdirSync(uploadsPath, { recursive: true });
  app.useStaticAssets(uploadsPath, { prefix: '/uploads' });

  // Serve static files from admin/dist in production
  if (process.env.NODE_ENV === 'production') {
    app.useStaticAssets(join(__dirname, '..', 'admin', 'dist'), {
      prefix: '/admin',
    });

    // Fallback to index.html for SPA routing
    app.use('/admin/*', (req, res) => {
      res.sendFile(join(__dirname, '..', 'admin', 'dist', 'index.html'));
    });
  }

  await app.listen(process.env.PORT || 8000);
}
bootstrap();
