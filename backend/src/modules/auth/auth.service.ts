import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/db';
import { env } from '../../config/env';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
} from '../../errors/AppError';
import { signToken } from '../../middleware/auth';
import { sendOtpEmail } from '../../utils/mailer';
import {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  SendOtpInput,
  UpdateProfileInput,
  VerifyOtpInput,
} from './auth.schema';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  emailVerified: boolean;
  createdAt: Date;
}

interface VerificationTokenPayload {
  email: string;
  purpose: 'email-verification';
}

const OTP_EXPIRY_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

export class AuthService {
  async sendOtp(input: SendOtpInput): Promise<{ message: string; devOtp?: string }> {
    const code = crypto.randomInt(100000, 1000000).toString();
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

    await prisma.otpVerification.deleteMany({
      where: { email: input.email, verifiedAt: null },
    });

    await prisma.otpVerification.create({
      data: {
        email: input.email,
        codeHash,
        expiresAt,
      },
    });

    const sentOverSmtp = await sendOtpEmail(input.email, code);

    return {
      message: sentOverSmtp
        ? 'Verification code sent to your email'
        : 'Verification code generated (dev preview mode)',
      ...(env.NODE_ENV !== 'production' && !sentOverSmtp ? { devOtp: code } : {}),
    };
  }

  async verifyOtp(
    input: VerifyOtpInput
  ): Promise<{ verified: boolean; verificationToken: string }> {
    const record = await prisma.otpVerification.findFirst({
      where: { email: input.email, verifiedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      throw new BadRequestError('No pending verification code found for this email');
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      throw new TooManyRequestsError('Too many invalid OTP attempts. Please request a new code.');
    }

    if (record.expiresAt <= new Date()) {
      throw new BadRequestError('Verification code has expired. Please request a new code.');
    }

    const matches = await bcrypt.compare(input.otp, record.codeHash);
    if (!matches) {
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestError('Invalid verification code');
    }

    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { verifiedAt: new Date() },
    });

    await prisma.user.updateMany({
      where: { email: input.email },
      data: { emailVerified: true },
    });

    const verificationToken = jwt.sign(
      { email: input.email, purpose: 'email-verification' } satisfies VerificationTokenPayload,
      env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    return { verified: true, verificationToken };
  }

  async register(input: RegisterInput): Promise<{ token: string; user: PublicUser }> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictError('Email is already registered');
    }

    let emailVerified = false;
    if (input.verificationToken) {
      try {
        const decoded = jwt.verify(
          input.verificationToken,
          env.JWT_SECRET
        ) as VerificationTokenPayload;
        if (decoded.purpose !== 'email-verification' || decoded.email !== input.email) {
          throw new BadRequestError('Verification token does not match this email');
        }
        emailVerified = true;
      } catch (err) {
        if (err instanceof BadRequestError) throw err;
        throw new BadRequestError('Invalid or expired verification token');
      }
    } else if (env.REQUIRE_EMAIL_OTP) {
      throw new BadRequestError('Email OTP verification is required to register');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const created = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: 'USER',
        emailVerified,
      },
    });

    const user: PublicUser = {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role as 'USER' | 'ADMIN',
      emailVerified: created.emailVerified,
      createdAt: created.createdAt,
    };

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    return { token, user };
  }

  async login(input: LoginInput): Promise<{ token: string; user: PublicUser }> {
    const found = await prisma.user.findUnique({ where: { email: input.email } });
    if (!found) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const valid = await bcrypt.compare(input.password, found.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const user: PublicUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role as 'USER' | 'ADMIN',
      emailVerified: found.emailVerified,
      createdAt: found.createdAt,
    };

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    return { token, user };
  }

  async forgotPassword(input: ForgotPasswordInput): Promise<{ message: string; devOtp?: string }> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (!existing) {
      return { message: 'If an account exists for this email, a reset code has been sent' };
    }
    return this.sendOtp({ email: input.email });
  }

  async resetPassword(input: ResetPasswordInput): Promise<{ message: string }> {
    await this.verifyOtp({ email: input.email, otp: input.otp });

    const passwordHash = await bcrypt.hash(input.newPassword, 10);
    await prisma.user.update({
      where: { email: input.email },
      data: { passwordHash, emailVerified: true },
    });

    return { message: 'Password updated successfully' };
  }

  async getProfile(userId: number): Promise<{
    user: PublicUser;
    stats: { totalBookings: number; activeTickets: number; totalSpent: number };
  }> {
    const found = await prisma.user.findUnique({ where: { id: userId } });
    if (!found) {
      throw new NotFoundError('User not found');
    }

    const bookings = await prisma.booking.findMany({ where: { userId } });
    let activeTickets = 0;
    let totalSpent = 0;
    for (const b of bookings) {
      if (b.status === 'CONFIRMED') {
        activeTickets += b.tickets;
        totalSpent += b.totalPrice;
      }
    }

    return {
      user: {
        id: found.id,
        name: found.name,
        email: found.email,
        role: found.role as 'USER' | 'ADMIN',
        emailVerified: found.emailVerified,
        createdAt: found.createdAt,
      },
      stats: {
        totalBookings: bookings.length,
        activeTickets,
        totalSpent: Number(totalSpent.toFixed(2)),
      },
    };
  }

  async updateProfile(userId: number, input: UpdateProfileInput): Promise<{ user: PublicUser }> {
    const found = await prisma.user.findUnique({ where: { id: userId } });
    if (!found) {
      throw new NotFoundError('User not found');
    }

    let passwordHash = found.passwordHash;
    if (input.newPassword) {
      const valid = await bcrypt.compare(input.currentPassword || '', found.passwordHash);
      if (!valid) {
        throw new UnauthorizedError('Current password is incorrect');
      }
      passwordHash = await bcrypt.hash(input.newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        name: input.name ?? found.name,
        passwordHash,
      },
    });

    return {
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role as 'USER' | 'ADMIN',
        emailVerified: updated.emailVerified,
        createdAt: updated.createdAt,
      },
    };
  }
}
