import request from 'supertest';
import { createApp } from '../../src/app';
import { signToken } from '../../src/middleware/auth';
import { createTestEvent, createTestUser, resetDatabase } from '../helpers/db';

describe('Events API (/api/events)', () => {
  const app = createApp();
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    await resetDatabase();
    const admin = await createTestUser({ email: 'admin@test.com', role: 'ADMIN' });
    const user = await createTestUser({ email: 'user@test.com', role: 'USER' });

    adminToken = signToken({ userId: admin.id, email: admin.email, role: 'ADMIN' });
    userToken = signToken({ userId: user.id, email: user.email, role: 'USER' });
  });

  const sampleEvent = {
    code: 'EVT-001',
    name: 'Tech Summit 2026',
    venue: 'Grand Hall, Mumbai',
    category: 'conference',
    dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    price: 49.99,
    seatsAvailable: 100,
  };

  describe('POST /api/events', () => {
    it('creates an event as admin and returns 201', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent);

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        code: 'EVT-001',
        name: 'Tech Summit 2026',
        seatsAvailable: 100,
      });
    });

    it('rejects non-admin user with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(sampleEvent);

      expect(res.status).toBe(403);
    });

    it('rejects duplicate event code with 409', async () => {
      await createTestEvent({ code: 'EVT-001' });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent);

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/code/i);
    });
  });

  describe('GET /api/events', () => {
    it('returns only upcoming events', async () => {
      await createTestEvent({
        code: 'EVT-UP',
        dateTime: new Date(Date.now() + 86400000),
      });
      await createTestEvent({
        code: 'EVT-PAST',
        dateTime: new Date(Date.now() - 86400000),
      });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('EVT-UP');
    });

    it('rejects unauthenticated requests to /api/events with 401', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('returns upcoming events on public read-only /api/events/public without auth', async () => {
      await createTestEvent({
        code: 'EVT-PUB',
        dateTime: new Date(Date.now() + 86400000),
      });
      const res = await request(app).get('/api/events/public');
      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('EVT-PUB');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await createTestEvent({
        code: 'EVT-1',
        name: 'Tech Summit',
        venue: 'Mumbai Expo',
        category: 'conference',
        price: 50,
        dateTime: new Date(Date.now() + 5 * 86400000),
      });
      await createTestEvent({
        code: 'EVT-2',
        name: 'Rock Night',
        venue: 'Delhi Arena',
        category: 'concert',
        price: 150,
        dateTime: new Date(Date.now() + 10 * 86400000),
      });
    });

    it('combines category and price range filters', async () => {
      const res = await request(app)
        .get('/api/events/search?category=concert&minPrice=100&maxPrice=200')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('EVT-2');
    });

    it('filters by name and venue', async () => {
      const res = await request(app)
        .get('/api/events/search?name=Tech&venue=Mumbai')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('EVT-1');
    });

    it('filters by date range', async () => {
      const startDate = new Date(Date.now() + 8 * 86400000).toISOString();
      const endDate = new Date(Date.now() + 12 * 86400000).toISOString();
      const res = await request(app)
        .get(`/api/events/search?startDate=${startDate}&endDate=${endDate}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].code).toBe('EVT-2');
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    it('updates event details and rejects duplicate code on update', async () => {
      const ev1 = await createTestEvent({ code: 'EVT-1' });
      await createTestEvent({ code: 'EVT-2' });

      const dupRes = await request(app)
        .put(`/api/events/${ev1.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ code: 'EVT-2' });
      expect(dupRes.status).toBe(409);

      const okRes = await request(app)
        .put(`/api/events/${ev1.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Summit', price: 75 });
      expect(okRes.status).toBe(200);
      expect(okRes.body.event.name).toBe('Updated Summit');
    });

    it('deletes an event as admin', async () => {
      const ev = await createTestEvent({ code: 'EVT-DEL' });
      const res = await request(app)
        .delete(`/api/events/${ev.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });
  });
});
