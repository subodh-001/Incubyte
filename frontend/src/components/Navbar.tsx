import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Shield, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logoutUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const linkClass = (path: string) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      location.pathname === path
        ? 'bg-[#171614] text-[#F7F5F0]'
        : 'text-[#5C5852] hover:text-[#171614] hover:bg-[#EDEAE2]'
    }`;

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  return (
    <header className="bg-[#F7F5F0]/95 backdrop-blur-sm border-b border-[#171614]/10 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 text-[#171614]">
            <span className="w-7 h-7 rounded-lg bg-[#C84323] text-white flex items-center justify-center">
              <Ticket className="w-4 h-4" strokeWidth={1.5} />
            </span>
            <span className="font-semibold text-base tracking-tight">Eventify</span>
          </Link>

          {user && (
            <nav className="flex items-center gap-1">
              <Link to="/" className={linkClass('/')}>
                Box office
              </Link>
              <Link to="/events" className={linkClass('/events')}>
                All events
              </Link>
              <Link to="/bookings" className={linkClass('/bookings')}>
                My bookings
              </Link>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className={`${linkClass('/admin')} flex items-center gap-1.5`}>
                  <Shield className="w-4 h-4" strokeWidth={1.5} />
                  Admin
                </Link>
              )}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link
                to="/profile"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
                  location.pathname === '/profile'
                    ? 'bg-[#EDEAE2] text-[#171614]'
                    : 'text-[#5C5852] hover:bg-[#EDEAE2]/70 hover:text-[#171614]'
                }`}
                title="View profile"
              >
                <span className="w-6 h-6 rounded-full bg-[#171614] text-[#F7F5F0] text-xs font-medium flex items-center justify-center uppercase">
                  {user.name.slice(0, 1)}
                </span>
                <span className="hidden sm:inline font-medium text-[#171614]">{user.name}</span>
                <span className="hidden sm:inline font-mono text-xs px-1.5 py-0.5 rounded bg-[#EDEAE2] text-[#5C5852]">
                  {user.role === 'ADMIN' ? 'Admin' : 'Member'}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[#5C5852] hover:text-[#B42318] hover:bg-[#B42318]/5 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-1.5 text-sm font-medium text-[#5C5852] hover:text-[#171614] transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-medium bg-[#171614] hover:bg-[#2C2A26] text-[#F7F5F0] rounded-lg transition-colors"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
