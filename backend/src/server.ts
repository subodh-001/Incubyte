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

  const eventCount = await prisma.event.count();
  if (eventCount === 0) {
    const dayMs = 24 * 60 * 60 * 1000;
    const now = Date.now();

    await prisma.event.createMany({
      data: [
        {
          code: 'EVT-CONF-101',
          name: 'Global Tech & AI Summit 2027',
          venue: 'Jio World Convention Centre, Mumbai',
          category: 'conference',
          dateTime: new Date(now + 10 * dayMs),
          price: 79.99,
          seatsAvailable: 120,
        },
        {
          code: 'EVT-CONC-202',
          name: 'Midnight Indie Rock Live',
          venue: 'DY Patil Stadium, Navi Mumbai',
          category: 'concert',
          dateTime: new Date(now + 18 * dayMs),
          price: 49.5,
          seatsAvailable: 250,
        },
        {
          code: 'EVT-SPRT-303',
          name: 'Champions T20 Night Clash',
          venue: 'Wankhede Stadium, Mumbai',
          category: 'sports',
          dateTime: new Date(now + 25 * dayMs),
          price: 95.0,
          seatsAvailable: 80,
        },
        {
          code: 'EVT-THTR-404',
          name: 'The Phantom Stage Musical',
          venue: 'NCPA Tata Theatre, Mumbai',
          category: 'theatre',
          dateTime: new Date(now + 32 * dayMs),
          price: 60.0,
          seatsAvailable: 45,
        },
        {
          code: 'EVT-CONC-505',
          name: 'Acoustic Unplugged Evening',
          venue: 'Royal Opera House, Mumbai',
          category: 'concert',
          dateTime: new Date(now + 40 * dayMs),
          price: 35.0,
          seatsAvailable: 0,
        },
        {
          code: 'EVT-CONF-606',
          name: 'Cloud & DevOps Architecture Day',
          venue: 'Bengaluru International Exhibition Centre',
          category: 'conference',
          dateTime: new Date(now + 50 * dayMs),
          price: 110.0,
          seatsAvailable: 60,
        },
      ],
    });
    console.log('Seeded 6 sample upcoming events');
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

