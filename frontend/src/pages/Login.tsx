import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const successNotice = (location.state as { message?: string } | null)?.message;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await authApi.login({ email, password });
      loginUser(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#F7F5F0] p-6">
      <div className="w-full max-w-md bg-white rounded-xl border border-[#171614]/12 shadow-[0_2px_12px_rgba(23,22,20,0.05)] p-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-[#171614]">Sign in to Eventify</h1>
          <p className="text-sm text-[#5C5852] mt-1">Access upcoming events and your tickets</p>
        </div>

        {successNotice && (
          <div className="mb-4 p-3 rounded-lg bg-[#15803D]/10 border border-[#15803D]/25 text-[#14532D] text-sm">
            {successNotice}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#B42318]/10 border border-[#B42318]/25 text-[#7A271A] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-[#171614]">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs text-[#5C5852] hover:text-[#171614] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 pr-10 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-sm focus:bg-white focus:border-[#171614]/40 focus:outline-none"
                placeholder="••••••••"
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
            className="w-full py-2.5 bg-[#C84323] hover:bg-[#AD3619] text-white text-sm font-medium rounded-lg transition-colors"
          >
            Sign in
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5C5852]">
          New to Eventify?{' '}
          <Link to="/register" className="text-[#171614] font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
