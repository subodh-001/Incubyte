import { AuthService } from '../../src/modules/auth/auth.service';
import { resetDatabase } from '../helpers/db';
import { ConflictError, UnauthorizedError } from '../../src/errors/AppError';

describe('AuthService (unit)', () => {
  const authService = new AuthService();

  beforeEach(async () => {
    await resetDatabase();
  });

  it('registers a user and hashes password', async () => {
    const result = await authService.register({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'Password123!',
    });

    expect(result.token).toBeTruthy();
    expect(result.user.email).toBe('jane@example.com');
    expect(result.user.role).toBe('USER');
  });

  it('throws ConflictError on duplicate email', async () => {
    await authService.register({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'Password123!',
    });

    await expect(
      authService.register({
        name: 'Jane Two',
        email: 'jane@example.com',
        password: 'Password123!',
      })
    ).rejects.toThrow(ConflictError);
  });

  it('throws UnauthorizedError on bad credentials', async () => {
    await authService.register({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'Password123!',
    });

    await expect(
      authService.login({ email: 'jane@example.com', password: 'WrongPassword!' })
    ).rejects.toThrow(UnauthorizedError);
  });
});
