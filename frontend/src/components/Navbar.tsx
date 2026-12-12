import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Ticket, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logoutUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const linkClass = (path: string) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100'
    }`;

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-slate-900">
            <Ticket className="w-5 h-5 text-indigo-600" />
            <span>Eventify</span>
          </Link>
          {user && (
            <nav className="flex items-center gap-1">
              <Link to="/events" className={linkClass('/events')}>
                Upcoming Events
              </Link>
              <Link to="/bookings" className={linkClass('/bookings')}>
                My Bookings
              </Link>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className={`${linkClass('/admin')} flex items-center gap-1`}>
                  <Shield className="w-4 h-4" />
                  Admin
                </Link>
              )}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-slate-600 hidden sm:inline">
                {user.name}{' '}
                <span className="text-xs px-2 py-0.5 bg-slate-100 rounded-full">{user.role}</span>
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 rounded-lg transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-1.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
