import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/db';
import { signToken } from '../../src/middleware/auth';
import { createTestEvent, createTestUser, resetDatabase } from '../helpers/db';

describe('Bookings API', () => {
  const app = createApp();
  let adminToken: string;
  let userToken: string;
  let otherUserToken: string;
  let upcomingEventId: number;
  let pastEventId: number;

  beforeEach(async () => {
    await resetDatabase();
    const admin = await createTestUser({ email: 'admin@test.com', role: 'ADMIN' });
    const user1 = await createTestUser({ email: 'user1@test.com', role: 'USER' });
    const user2 = await createTestUser({ email: 'user2@test.com', role: 'USER' });

    adminToken = signToken({ userId: admin.id, email: admin.email, role: 'ADMIN' });
    userToken = signToken({ userId: user1.id, email: user1.email, role: 'USER' });
    otherUserToken = signToken({ userId: user2.id, email: user2.email, role: 'USER' });

    const upcoming = await createTestEvent({
      code: 'EVT-UP',
      name: 'Upcoming Concert',
      price: 50,
      seatsAvailable: 10,
      dateTime: new Date(Date.now() + 7 * 86400000),
    });
    upcomingEventId = upcoming.id;

    const past = await createTestEvent({
      code: 'EVT-PAST',
      name: 'Past Concert',
      price: 30,
      seatsAvailable: 10,
      dateTime: new Date(Date.now() - 86400000),
    });
    pastEventId = past.id;
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('adds seats as admin and rejects non-admin or invalid seat counts', async () => {
      const forbidden = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 20 });
      expect(forbidden.status).toBe(403);

      const bad = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(bad.status).toBe(400);

      const ok = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 20 });
      expect(ok.status).toBe(200);
      expect(ok.body.event.seatsAvailable).toBe(30);
    });
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, stores totalPrice snapshot, and decrements seatsAvailable', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        eventId: upcomingEventId,
        tickets: 3,
        totalPrice: 150,
        status: 'CONFIRMED',
      });

      const ev = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(ev?.seatsAvailable).toBe(7);
    });

    it('rejects invalid ticket counts (0, -1, 1.5, "abc", > seats) without changing seats', async () => {
      for (const bad of [0, -1, 1.5, 'abc', 15]) {
        const res = await request(app)
          .post(`/api/events/${upcomingEventId}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: bad });
        expect(res.status).toBe(400);
      }

      const ev = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(ev?.seatsAvailable).toBe(10);
    });

    it('rejects booking for past events', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/past/i);
    });

    it('prevents overbooking under concurrent requests', async () => {
      const limitedEvent = await createTestEvent({
        code: 'EVT-LIMITED',
        seatsAvailable: 5,
        price: 25,
      });

      const [r1, r2] = await Promise.all([
        request(app)
          .post(`/api/events/${limitedEvent.id}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: 4 }),
        request(app)
          .post(`/api/events/${limitedEvent.id}/book`)
          .set('Authorization', `Bearer ${otherUserToken}`)
          .send({ tickets: 4 }),
      ]);

      const statuses = [r1.status, r2.status].sort();
      expect(statuses).toEqual([201, 400]);

      const ev = await prisma.event.findUnique({ where: { id: limitedEvent.id } });
      expect(ev?.seatsAvailable).toBe(1);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    it('lists user bookings and handles cancel rules (owner only, returns seats, double cancel -> 409)', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });
      const bookingId = bookRes.body.booking.id;

      const meRes = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.bookings).toHaveLength(1);
      expect(meRes.body.bookings[0].event.name).toBe('Upcoming Concert');

      // Non-owner cannot cancel
      const forbidden = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      expect(forbidden.status).toBe(403);

      // Owner cancels
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking.status).toBe('CANCELLED');

      // Seats returned
      const ev = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(ev?.seatsAvailable).toBe(10);

      // Double cancel -> 409
      const doubleCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(doubleCancel.status).toBe(409);
    });
  });

  describe('GET /api/bookings/admin', () => {
    it('returns all bookings and summary stats for admin, and rejects non-admin with 403', async () => {
      await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      const forbidden = await request(app)
        .get('/api/bookings/admin')
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbidden.status).toBe(403);

      const ok = await request(app)
        .get('/api/bookings/admin')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(ok.status).toBe(200);
      expect(ok.body.bookings).toHaveLength(1);
      expect(ok.body.summary).toMatchObject({
        totalBookings: 1,
        confirmedTickets: 2,
        totalRevenue: 100,
      });
    });
  });
});
