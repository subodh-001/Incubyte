import request from 'supertest';
import { createApp } from '../../src/app';
import { resetDatabase } from '../helpers/db';

describe('Auth API (/api/auth)', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetDatabase();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user and returns 201 with token and public user', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'USER',
      });
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it('rejects duplicate email with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Two',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already/i);
    });

    it('rejects invalid input with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'SecretPassword1!',
      });
    });

    it('logs in with valid credentials and returns 200', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'SecretPassword1!',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('bob@example.com');
    });

    it('rejects wrong password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
    });

    it('rejects unknown email with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'SecretPassword1!',
      });

      expect(res.status).toBe(401);
    });
  });

  describe('GET & PUT /api/auth/me', () => {
    it('returns authenticated user profile with booking stats and rejects unauthenticated requests', async () => {
      const unauth = await request(app).get('/api/auth/me');
      expect(unauth.status).toBe(401);

      const reg = await request(app).post('/api/auth/register').send({
        name: 'Profile User',
        email: 'profile@example.com',
        password: 'Password123!',
      });

      const me = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${reg.body.token}`);

      expect(me.status).toBe(200);
      expect(me.body.user).toMatchObject({
        name: 'Profile User',
        email: 'profile@example.com',
        role: 'USER',
      });
      expect(me.body.stats).toMatchObject({
        totalBookings: 0,
        activeTickets: 0,
        totalSpent: 0,
      });
    });

    it('updates name and password when currentPassword matches', async () => {
      const reg = await request(app).post('/api/auth/register').send({
        name: 'Old Name',
        email: 'edit@example.com',
        password: 'OldPassword1!',
      });

      const wrongPass = await request(app)
        .put('/api/auth/me')
        .set('Authorization', `Bearer ${reg.body.token}`)
        .send({ currentPassword: 'WrongPassword!', newPassword: 'NewPassword2!' });
      expect(wrongPass.status).toBe(401);

      const updated = await request(app)
        .put('/api/auth/me')
        .set('Authorization', `Bearer ${reg.body.token}`)
        .send({
          name: 'New Name',
          currentPassword: 'OldPassword1!',
          newPassword: 'NewPassword2!',
        });
      expect(updated.status).toBe(200);
      expect(updated.body.user.name).toBe('New Name');

      const loginNew = await request(app).post('/api/auth/login').send({
        email: 'edit@example.com',
        password: 'NewPassword2!',
      });
      expect(loginNew.status).toBe(200);
    });
  });
});
