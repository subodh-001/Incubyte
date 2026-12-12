import request from 'supertest';
import { createApp } from '../../src/app';
import { signToken } from '../../src/middleware/auth';
import { createTestEvent, createTestUser, resetDatabase } from '../helpers/db';

describe('Production Edge Cases & Human Error Guards', () => {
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

  it('returns 400 JSON for malformed JSON request body', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "bad-json"');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/invalid json/i);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });

  it('rejects creating an event in the past with 400', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: 'EVT-PAST-1',
        name: 'Yesterday Show',
        venue: 'Hall',
        category: 'concert',
        dateTime: new Date(Date.now() - 3600_000).toISOString(),
        price: 40,
        seatsAvailable: 50,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/future/i);
  });

  it('normalizes event code to uppercase and rejects case-variant duplicates', async () => {
    const future = new Date(Date.now() + 86400_000).toISOString();
    const first = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: 'evt-case',
        name: 'Case Event',
        venue: 'Arena',
        category: 'concert',
        dateTime: future,
        price: 30,
        seatsAvailable: 20,
      });

    expect(first.status).toBe(201);
    expect(first.body.event.code).toBe('EVT-CASE');

    const dup = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: 'EVT-CASE',
        name: 'Another Event',
        venue: 'Arena',
        category: 'concert',
        dateTime: future,
        price: 30,
        seatsAvailable: 20,
      });

    expect(dup.status).toBe(409);
  });

  it('rejects invalid search ranges (minPrice > maxPrice, startDate > endDate, invalid date)', async () => {
    const badPrice = await request(app)
      .get('/api/events/search?minPrice=200&maxPrice=50')
      .set('Authorization', `Bearer ${userToken}`);
    expect(badPrice.status).toBe(400);

    const badDateOrder = await request(app)
      .get('/api/events/search?startDate=2027-05-10&endDate=2027-05-01')
      .set('Authorization', `Bearer ${userToken}`);
    expect(badDateOrder.status).toBe(400);

    const invalidDate = await request(app)
      .get('/api/events/search?startDate=not-a-date')
      .set('Authorization', `Bearer ${userToken}`);
    expect(invalidDate.status).toBe(400);
  });

  it('prevents deleting an event with active confirmed bookings until cancelled', async () => {
    const ev = await createTestEvent({
      code: 'EVT-ACTIVE',
      seatsAvailable: 10,
      dateTime: new Date(Date.now() + 86400_000),
    });

    const bookRes = await request(app)
      .post(`/api/events/${ev.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });
    expect(bookRes.status).toBe(201);

    const delBlocked = await request(app)
      .delete(`/api/events/${ev.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delBlocked.status).toBe(409);
    expect(delBlocked.body.error).toMatch(/active confirmed bookings/i);

    await request(app)
      .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const delAllowed = await request(app)
      .delete(`/api/events/${ev.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delAllowed.status).toBe(200);
  });
});
