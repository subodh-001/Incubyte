import { prisma } from '../../src/config/db';
import bcrypt from 'bcryptjs';

export async function resetDatabase() {
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.otpVerification.deleteMany();
  await prisma.user.deleteMany();
}

export async function createTestUser(overrides: Partial<{
  name: string;
  email: string;
  password: string;
  role: 'USER' | 'ADMIN';
}> = {}) {
  const passwordHash = await bcrypt.hash(overrides.password ?? 'Password123!', 10);
  return prisma.user.create({
    data: {
      name: overrides.name ?? 'Test User',
      email: overrides.email ?? `user-${Date.now()}-${Math.random()}@example.com`,
      passwordHash,
      role: overrides.role ?? 'USER',
    },
  });
}

export async function createTestEvent(overrides: Partial<{
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
}> = {}) {
  return prisma.event.create({
    data: {
      code: overrides.code ?? `EVT-${Math.floor(Math.random() * 100000)}`,
      name: overrides.name ?? 'Sample Event',
      venue: overrides.venue ?? 'Main Auditorium',
      category: overrides.category ?? 'conference',
      dateTime: overrides.dateTime ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      price: overrides.price ?? 50,
      seatsAvailable: overrides.seatsAvailable ?? 100,
    },
  });
}

