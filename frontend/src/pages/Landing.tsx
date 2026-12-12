import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Lock,
  Mic2,
  RefreshCw,
  ShieldCheck,
  Theater,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const categories = [
  {
    title: 'Concerts & Live Music',
    description: 'Arena tours, indie nights, and acoustic sessions with instant seat confirmation.',
    icon: Mic2,
    tag: 'Concert',
  },
  {
    title: 'Tech & Conferences',
    description: 'Developer summits, workshops, and keynotes with transparent pricing.',
    icon: Users,
    tag: 'Conference',
  },
  {
    title: 'Championship Sports',
    description: 'Stadium fixtures and derby matches with live seat inventory updates.',
    icon: Trophy,
    tag: 'Sports',
  },
  {
    title: 'Theatre & Arts',
    description: 'Plays, stand-up specials, and cultural showcases curated near you.',
    icon: Theater,
    tag: 'Theatre',
  },
];

const steps = [
  {
    step: '01',
    title: 'Explore Upcoming Events',
    description: 'Filter by name, venue, category, date range, or ticket budget in seconds.',
  },
  {
    step: '02',
    title: 'Book With Seat Lock',
    description: 'Select ticket count and lock seats atomically with guaranteed price snapshots.',
  },
  {
    step: '03',
    title: 'Manage or Cancel Anytime',
    description: 'View all tickets in My Bookings and cancel prior to start time with automatic seat return.',
  },
];

export function Landing() {
  const { user } = useAuth();

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold">
              <Ticket className="w-3.5 h-3.5" />
              <span>Real-time Seat Inventory &amp; Instant Booking</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Book live events with{' '}
              <span className="text-indigo-600">zero double-booking</span> and instant control.
            </h1>

            <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
              Eventify brings concerts, conferences, sports, and theatre together in one clean
              platform. Search upcoming shows, lock tickets atomically, and manage bookings
              effortlessly.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {user ? (
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition"
                >
                  Open Events Dashboard
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition"
                  >
                    Get Started Free
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 font-semibold rounded-xl border border-slate-300 transition"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Transactional Seat Locking
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Pre-event Free Cancellation
              </span>
            </div>
          </div>

          {/* Ticket Pass Showcase Card */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-indigo-400 font-semibold">
                    Featured Pass
                  </p>
                  <h2 className="text-xl font-bold mt-0.5">Global Tech Summit 2026</h2>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
                  CONFIRMED
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-400 text-xs">Venue</p>
                  <p className="font-medium mt-0.5">Grand Expo Center</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Event Code</p>
                  <p className="font-mono font-medium mt-0.5">TECH-2026</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Tickets</p>
                  <p className="font-medium mt-0.5">2 Seats Reserved</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Price Snapshot</p>
                  <p className="font-semibold text-indigo-300 mt-0.5">₹1,598.00</p>
                </div>
              </div>

              <div className="pt-4 border-t border-dashed border-slate-700 flex items-center justify-between text-xs text-slate-400">
                <span>Protected by Atomic Transactions</span>
                <span className="text-white font-medium">Instant E-Ticket</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Every kind of live experience
          </h2>
          <p className="text-slate-600 mt-2">
            Browse curated categories and filter instantly by price, venue, or schedule.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.title}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  {cat.tag}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1 mb-2">{cat.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{cat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How Eventify Works</h2>
            <p className="text-slate-600 mt-2">
              From discovery to booking confirmation in three straightforward steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <span className="inline-block text-xs font-mono font-bold px-2.5 py-1 rounded bg-indigo-600 text-white">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reliability Guarantees */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 flex gap-4">
            <Lock className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900">Concurrency Safe</h3>
              <p className="text-sm text-slate-600 mt-1">
                Conditional seat updates inside database transactions prevent overbooking even under
                simultaneous requests.
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 flex gap-4">
            <RefreshCw className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900">One-Click Cancellation</h3>
              <p className="text-sm text-slate-600 mt-1">
                Cancel confirmed bookings anytime before event start and automatically release seats
                back to the pool.
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 flex gap-4">
            <ShieldCheck className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900">Role-Based Admin Tools</h3>
              <p className="text-sm text-slate-600 mt-1">
                Dedicated admin dashboard to publish events, edit schedules, and top up seat
                capacity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <CalendarCheck className="w-4 h-4 text-indigo-600" />
            <span>Eventify</span>
          </div>
          <p>Built with TDD • Node.js, Express, Prisma, React &amp; Tailwind CSS</p>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/events" className="text-indigo-600 hover:underline font-medium">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="hover:text-slate-900">
                  Sign In
                </Link>
                <Link to="/register" className="text-indigo-600 hover:underline font-medium">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

