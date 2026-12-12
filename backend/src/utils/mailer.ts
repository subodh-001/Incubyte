import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { AppError } from '../errors/AppError';

export async function sendOtpEmail(toEmail: string, otpCode: string): Promise<boolean> {
  if (env.NODE_ENV === 'test' || !env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    if (env.NODE_ENV !== 'test') {
      console.log(`[DEV OTP] Verification code for ${toEmail}: ${otpCode}`);
    }
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    connectionTimeout: 10000,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: toEmail,
      subject: 'Your Eventify verification code',
      text: `Your Eventify verification code is ${otpCode}. It expires in 10 minutes.`,
      html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e5e5;border-radius:12px;">
      <h2 style="margin:0 0 8px;color:#171614;">Eventify Email Verification</h2>
      <p style="margin:0 0 16px;color:#5c5852;font-size:14px;">Use the verification code below to complete your registration. It expires in 10 minutes.</p>
      <div style="font-family:monospace;font-size:28px;font-weight:700;letter-spacing:6px;padding:14px 20px;background:#f7f5f0;color:#c84323;border-radius:8px;text-align:center;">${otpCode}</div>
    </div>`,
    });
    return true;
  } catch (err) {
    console.error('SMTP email error:', err);
    throw new AppError('Unable to send verification email right now. Please try again.', 502);
  }
}
