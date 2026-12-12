import bcrypt from 'bcryptjs';
import { prisma } from '../../config/db';
import { ConflictError, UnauthorizedError } from '../../errors/AppError';
import { signToken } from '../../middleware/auth';
import { LoginInput, RegisterInput } from './auth.schema';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
}

export class AuthService {
  async register(input: RegisterInput): Promise<{ token: string; user: PublicUser }> {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictError('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const created = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: 'USER',
      },
    });

    const user: PublicUser = {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role as 'USER' | 'ADMIN',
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
      createdAt: found.createdAt,
    };

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    return { token, user };
  }
}

