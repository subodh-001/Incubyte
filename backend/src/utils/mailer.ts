import nodemailer from 'nodemailer';
import { env } from '../config/env';

export async function sendOtpEmail(toEmail: string, otpCode: string): Promise<boolean> {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    if (env.NODE_ENV !== 'test') {
      console.log(`[DEV OTP] Verification code for ${toEmail}: ${otpCode}`);
    }
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: toEmail,
    subject: 'Your Eventify verification code',
    text: `Your Eventify verification code is ${otpCode}. It expires in 10 minutes.`,
    html: `<p>Your Eventify verification code is <strong>${otpCode}</strong>.</p><p>It expires in 10 minutes.</p>`,
  });

  return true;
}
