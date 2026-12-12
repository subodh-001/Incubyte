import { Router } from 'express';
import { validateBody } from '../../middleware/validate';
import { AuthController } from './auth.controller';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from './auth.schema';

export function createAuthRouter(): Router {
  const router = Router();
  const controller = new AuthController();

  router.post('/send-otp', validateBody(sendOtpSchema), controller.sendOtp);
  router.post('/verify-otp', validateBody(verifyOtpSchema), controller.verifyOtp);
  router.post('/register', validateBody(registerSchema), controller.register);
  router.post('/login', validateBody(loginSchema), controller.login);
  router.post('/forgot-password', validateBody(forgotPasswordSchema), controller.forgotPassword);
  router.post('/reset-password', validateBody(resetPasswordSchema), controller.resetPassword);

  return router;
}
