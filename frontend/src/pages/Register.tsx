import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function Register() {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await authApi.register({ name, email, password });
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
          <h1 className="text-xl font-semibold text-[#171614]">Create account</h1>
          <p className="text-sm text-[#5C5852] mt-1">Book tickets across live Indian events</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#B42318]/10 border border-[#B42318]/25 text-[#7A271A] text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-sm focus:bg-white focus:border-[#171614]/40 focus:outline-none"
              placeholder="At least 6 characters"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#C84323] hover:bg-[#AD3619] text-white text-sm font-medium rounded-lg transition-colors"
          >
            Create account
          </button>
        </form>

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
