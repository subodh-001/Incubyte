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
          code: 'EVT-IITB-101',
          name: 'Techfest IIT Bombay — AI & Robotics Summit',
          venue: 'IIT Bombay, Powai, Mumbai',
          category: 'conference',
          dateTime: new Date(now + 10 * dayMs),
          price: 799,
          seatsAvailable: 95,
        },
        {
          code: 'EVT-SUNB-202',
          name: 'Sunburn Arena Live — Mumbai Edition',
          venue: 'NSCI Dome, Worli, Mumbai',
          category: 'concert',
          dateTime: new Date(now + 18 * dayMs),
          price: 1299,
          seatsAvailable: 140,
        },
        {
          code: 'EVT-GHCI-303',
          name: 'Grace Hopper Celebration India (GHCI 2027)',
          venue: 'KTPO Convention Centre, Whitefield, Bengaluru',
          category: 'conference',
          dateTime: new Date(now + 40 * dayMs),
          price: 1499,
          seatsAvailable: 60,
        },
        {
          code: 'EVT-WANK-404',
          name: 'Champions T20 Night Clash — Mumbai',
          venue: 'Wankhede Stadium, Churchgate, Mumbai',
          category: 'sports',
          dateTime: new Date(now + 25 * dayMs),
          price: 1999,
          seatsAvailable: 22,
        },
        {
          code: 'EVT-NCPA-505',
          name: 'NCPA Tata Theatre — Contemporary Stage',
          venue: 'NCPA, Nariman Point, Mumbai',
          category: 'theatre',
          dateTime: new Date(now + 32 * dayMs),
          price: 699,
          seatsAvailable: 38,
        },
        {
          code: 'EVT-PRTH-606',
          name: 'Prithvi Theatre — Evening Showcase',
          venue: 'Prithvi Theatre, Juhu, Mumbai',
          category: 'theatre',
          dateTime: new Date(now + 14 * dayMs),
          price: 499,
          seatsAvailable: 0,
        },
        {
          code: 'EVT-DRPL-707',
          name: 'DrupalAsia & Open Source Summit',
          venue: 'NESCO Exhibition Centre, Goregaon, Mumbai',
          category: 'conference',
          dateTime: new Date(now + 22 * dayMs),
          price: 899,
          seatsAvailable: 85,
        },
        {
          code: 'EVT-INDG-808',
          name: 'Arijit & Indie Acoustic Live',
          venue: 'Palace Grounds, Bengaluru',
          category: 'concert',
          dateTime: new Date(now + 28 * dayMs),
          price: 1599,
          seatsAvailable: 18,
        },
        {
          code: 'EVT-ISL-909',
          name: 'ISL Super Derby — Mumbai City FC',
          venue: 'Mumbai Football Arena, Andheri, Mumbai',
          category: 'sports',
          dateTime: new Date(now + 35 * dayMs),
          price: 599,
          seatsAvailable: 110,
        },
        {
          code: 'EVT-NH7-110',
          name: 'NH7 Weekender — Pune Edition',
          venue: 'Mahalakshmi Lawns, Pune',
          category: 'concert',
          dateTime: new Date(now + 45 * dayMs),
          price: 1799,
          seatsAvailable: 88,
        },
        {
          code: 'EVT-PKL-111',
          name: 'Pro Kabaddi — Bengaluru Bulls Night',
          venue: 'Kanteerava Indoor Stadium, Bengaluru',
          category: 'sports',
          dateTime: new Date(now + 48 * dayMs),
          price: 749,
          seatsAvailable: 65,
        },
        {
          code: 'EVT-RANG-112',
          name: 'Ranga Shankara — Theatre Festival',
          venue: 'Ranga Shankara, JP Nagar, Bengaluru',
          category: 'theatre',
          dateTime: new Date(now + 52 * dayMs),
          price: 549,
          seatsAvailable: 42,
        },
      ],
    });
    console.log('Seeded 12 sample upcoming Indian events');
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

