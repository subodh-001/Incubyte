import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function Register() {
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await authApi.sendOtp(email);
      setDevOtpHint(res.devOtp || '');
      setStep('otp');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const verified = await authApi.verifyOtp(email, otp);
      const res = await authApi.register({
        name,
        email,
        password,
        verificationToken: verified.verificationToken,
      });
      loginUser(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    try {
      const res = await authApi.sendOtp(email);
      setDevOtpHint(res.devOtp || '');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#F7F5F0] p-6">
      <div className="w-full max-w-md bg-white rounded-xl border border-[#171614]/12 shadow-[0_2px_12px_rgba(23,22,20,0.05)] p-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-[#171614]">
            {step === 'details' ? 'Create account' : 'Verify your email'}
          </h1>
          <p className="text-sm text-[#5C5852] mt-1">
            {step === 'details'
              ? 'Book tickets across live Indian events'
              : `Enter the 6-digit code sent to ${email}`}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#B42318]/10 border border-[#B42318]/25 text-[#7A271A] text-sm">
            {error}
          </div>
        )}

        {step === 'details' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#171614] mb-1">Full name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-sm focus:bg-white focus:border-[#171614]/40 focus:outline-none"
                placeholder="Aarav Sharma"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#171614] mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-sm focus:bg-white focus:border-[#171614]/40 focus:outline-none"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#171614] mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 pr-10 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-sm focus:bg-white focus:border-[#171614]/40 focus:outline-none"
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#847F77] hover:text-[#171614]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#C84323] hover:bg-[#AD3619] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60"
            >
              {submitting ? 'Sending code...' : 'Send verification code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyAndRegister} className="space-y-4">
            {devOtpHint && (
              <div className="p-3 rounded-lg bg-[#F7F5F0] border border-[#171614]/12 text-xs text-[#5C5852]">
                Local dev preview (SMTP not configured) — Code:{' '}
                <span className="font-mono font-semibold text-[#171614]">{devOtpHint}</span>
              </div>
            )}

            <div>
              <label htmlFor="otp-code" className="block text-sm font-medium text-[#171614] mb-1">
                6-digit verification code
              </label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3 py-2.5 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-base font-mono tabular-nums tracking-[0.25em] text-center focus:bg-white focus:border-[#171614]/40 focus:outline-none"
                placeholder="000000"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || otp.length !== 6}
              className="w-full py-2.5 bg-[#C84323] hover:bg-[#AD3619] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {submitting ? 'Verifying...' : 'Verify & create account'}
            </button>

            <div className="flex items-center justify-between text-xs text-[#5C5852] pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep('details');
                  setOtp('');
                  setError('');
                }}
                className="hover:text-[#171614] underline"
              >
                Edit details
              </button>
              <button
                type="button"
                onClick={handleResend}
                className="hover:text-[#171614] font-medium"
              >
                Resend code
              </button>
            </div>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#5C5852]">
          Already registered?{' '}
          <Link to="/login" className="text-[#171614] font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
