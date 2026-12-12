import { execSync } from 'child_process';
import path from 'path';

process.env.DATABASE_URL = `file:${path.join(process.cwd(), 'prisma', 'test.db')}`;
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.REQUIRE_EMAIL_OTP = 'false';

beforeAll(() => {
  execSync('npx prisma db push --skip-generate', {
    stdio: 'ignore',
    env: { ...process.env },
  });
});
