import bcrypt from 'bcryptjs';
import { createApp } from './app';
import { prisma } from './config/db';
import { env } from './config/env';

async function bootstrap() {
  if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
    const existingAdmin = await prisma.user.findUnique({
      where: { email: env.ADMIN_EMAIL },
    });

    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
      await prisma.user.create({
        data: {
          name: 'System Admin',
          email: env.ADMIN_EMAIL,
          passwordHash,
          role: 'ADMIN',
          emailVerified: true,
        },
      });
      console.log(`Initialized admin account: ${env.ADMIN_EMAIL}`);
    }
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`Eventify API running on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    console.log('Shutting down gracefully...');
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
