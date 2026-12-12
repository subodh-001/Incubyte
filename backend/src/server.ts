import bcrypt from 'bcryptjs';
import { createApp } from './app';
import { prisma } from './config/db';
import { env } from './config/env';

async function bootstrap() {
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
      },
    });
    console.log(`Seeded default admin: ${env.ADMIN_EMAIL} / ${env.ADMIN_PASSWORD}`);
  }

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`Eventify API running on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
