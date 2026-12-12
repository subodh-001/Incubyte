import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/db';
import { resetDatabase } from '../helpers/db';

describe('Email OTP Verification API (/api/auth)', () => {
  const app = createApp();

  beforeEach(async () => {
    await resetDatabase();
    await prisma.otpVerification.deleteMany();
  });

  it('sends a 6-digit OTP and verifies it to issue a verificationToken', async () => {
    const sendRes = await request(app)
      .post('/api/auth/send-otp')
      .send({ email: 'otpuser@example.com' });

    expect(sendRes.status).toBe(200);
    expect(sendRes.body.devOtp).toMatch(/^\d{6}$/);

    const verifyRes = await request(app).post('/api/auth/verify-otp').send({
      email: 'otpuser@example.com',
      otp: sendRes.body.devOtp,
    });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.verified).toBe(true);
    expect(verifyRes.body.verificationToken).toBeDefined();

    const regRes = await request(app).post('/api/auth/register').send({
      name: 'OTP User',
      email: 'otpuser@example.com',
      password: 'Password123!',
      verificationToken: verifyRes.body.verificationToken,
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.user.emailVerified).toBe(true);
  });

  it('rejects wrong OTP and blocks after 5 failed attempts', async () => {
    await request(app).post('/api/auth/send-otp').send({ email: 'lock@example.com' });

    for (let i = 0; i < 5; i++) {
      const bad = await request(app)
        .post('/api/auth/verify-otp')
        .send({ email: 'lock@example.com', otp: '000000' });
      expect([400, 429]).toContain(bad.status);
    }

    const locked = await request(app)
      .post('/api/auth/verify-otp')
      .send({ email: 'lock@example.com', otp: '000000' });
    expect(locked.status).toBe(429);
  });

  it('rejects expired OTP', async () => {
    const sendRes = await request(app)
      .post('/api/auth/send-otp')
      .send({ email: 'expired@example.com' });

    await prisma.otpVerification.updateMany({
      where: { email: 'expired@example.com' },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    const verifyRes = await request(app).post('/api/auth/verify-otp').send({
      email: 'expired@example.com',
      otp: sendRes.body.devOtp,
    });

    expect(verifyRes.status).toBe(400);
    expect(verifyRes.body.error).toMatch(/expired/i);
  });

  it('rejects invalid verificationToken during registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bad Token User',
      email: 'bad@example.com',
      password: 'Password123!',
      verificationToken: 'tampered.jwt.token',
    });

    expect(res.status).toBe(400);
  });
});
