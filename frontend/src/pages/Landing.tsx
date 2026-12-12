import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Lock,
  Mic2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Theater,
  Ticket,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { bookingsApi, eventsApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { BookModal } from '../components/BookModal';
import { EventCard } from '../components/EventCard';
import { SearchBar, SearchFilters } from '../components/SearchBar';
import { useAuth } from '../context/AuthContext';
import { EventItem } from '../types';

const categoryPills = [
  { id: '', label: 'All Events', icon: Sparkles },
  { id: 'concert', label: 'Concert', icon: Mic2 },
  { id: 'conference', label: 'Conference', icon: Users },
  { id: 'sports', label: 'Sports', icon: Trophy },
  { id: 'theatre', label: 'Theatre', icon: Theater },
];

const emptyFilters: SearchFilters = {
  name: '',
  venue: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  startDate: '',
  endDate: '',
};

const guestShowcaseEvents: EventItem[] = [
  {
    id: 101,
    code: 'EVT-IITB-101',
    name: 'Techfest IIT Bombay — AI & Robotics Summit',
    venue: 'IIT Bombay, Powai, Mumbai',
    category: 'conference',
    dateTime: new Date(Date.now() + 10 * 86400_000).toISOString(),
    price: 799,
    seatsAvailable: 95,
    bookedSeats: 55,
  },
  {
    id: 102,
    code: 'EVT-SUNB-202',
    name: 'Sunburn Arena Live — Mumbai Edition',
    venue: 'NSCI Dome, Worli, Mumbai',
    category: 'concert',
    dateTime: new Date(Date.now() + 18 * 86400_000).toISOString(),
    price: 1299,
    seatsAvailable: 140,
    bookedSeats: 110,
  },
  {
    id: 103,
    code: 'EVT-WANK-404',
    name: 'Champions T20 Night Clash — Mumbai',
    venue: 'Wankhede Stadium, Churchgate, Mumbai',
    category: 'sports',
    dateTime: new Date(Date.now() + 25 * 86400_000).toISOString(),
    price: 1999,
    seatsAvailable: 22,
    bookedSeats: 178,
  },
  {
    id: 104,
    code: 'EVT-NCPA-505',
    name: 'NCPA Tata Theatre — Contemporary Stage',
    venue: 'NCPA, Nariman Point, Mumbai',
    category: 'theatre',
    dateTime: new Date(Date.now() + 32 * 86400_000).toISOString(),
    price: 699,
    seatsAvailable: 38,
    bookedSeats: 62,
  },
  {
    id: 105,
    code: 'EVT-GHCI-303',
    name: 'Grace Hopper Celebration India (GHCI 2027)',
    venue: 'KTPO Convention Centre, Whitefield, Bengaluru',
    category: 'conference',
    dateTime: new Date(Date.now() + 40 * 86400_000).toISOString(),
    price: 1499,
    seatsAvailable: 60,
    bookedSeats: 90,
  },
  {
    id: 106,
    code: 'EVT-PRTH-606',
    name: 'Prithvi Theatre — Evening Showcase',
    venue: 'Prithvi Theatre, Juhu, Mumbai',
    category: 'theatre',
    dateTime: new Date(Date.now() + 14 * 86400_000).toISOString(),
    price: 499,
    seatsAvailable: 0,
    bookedSeats: 120,
  },
  {
    id: 107,
    code: 'EVT-DRPL-707',
    name: 'DrupalAsia & Open Source Summit',
    venue: 'NESCO Exhibition Centre, Goregaon, Mumbai',
    category: 'conference',
    dateTime: new Date(Date.now() + 22 * 86400_000).toISOString(),
    price: 899,
    seatsAvailable: 85,
    bookedSeats: 40,
  },
  {
    id: 108,
    code: 'EVT-INDG-808',
    name: 'Arijit & Indie Acoustic Live',
    venue: 'Palace Grounds, Bengaluru',
    category: 'concert',
    dateTime: new Date(Date.now() + 28 * 86400_000).toISOString(),
    price: 1599,
    seatsAvailable: 18,
    bookedSeats: 182,
  },
  {
    id: 109,
    code: 'EVT-ISL-909',
    name: 'ISL Super Derby — Mumbai City FC',
    venue: 'Mumbai Football Arena, Andheri, Mumbai',
    category: 'sports',
    dateTime: new Date(Date.now() + 35 * 86400_000).toISOString(),
    price: 599,
    seatsAvailable: 110,
    bookedSeats: 70,
  },
];

export function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventItem[]>(guestShowcaseEvents);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadEvents = async (activeFilters: SearchFilters = filters) => {
    if (
      activeFilters.minPrice &&
      activeFilters.maxPrice &&
      Number(activeFilters.minPrice) > Number(activeFilters.maxPrice)
    ) {
      setBanner({ type: 'error', text: 'Minimum price cannot be greater than maximum price.' });
      return;
    }

    if (
      activeFilters.startDate &&
      activeFilters.endDate &&
      new Date(activeFilters.startDate) > new Date(activeFilters.endDate)
    ) {
      setBanner({ type: 'error', text: 'Start date cannot be after end date.' });
      return;
    }

    setBanner(null);

    if (!user) {
      const filtered = guestShowcaseEvents.filter((ev) => {
        if (
          activeFilters.name &&
          !ev.name.toLowerCase().includes(activeFilters.name.toLowerCase())
        ) {
          return false;
        }
        if (
          activeFilters.venue &&
          !ev.venue.toLowerCase().includes(activeFilters.venue.toLowerCase())
        ) {
          return false;
        }
        if (
          activeFilters.category &&
          ev.category.toLowerCase() !== activeFilters.category.toLowerCase()
        ) {
          return false;
        }
        if (activeFilters.minPrice && ev.price < Number(activeFilters.minPrice)) {
          return false;
        }
        if (activeFilters.maxPrice && ev.price > Number(activeFilters.maxPrice)) {
          return false;
        }
        return true;
      });
      setEvents(filtered);
      return;
    }

    setLoading(true);
    try {
      const hasFilters = Object.values(activeFilters).some((v) => v.trim() !== '');
      const list = hasFilters
        ? await eventsApi.search(activeFilters as unknown as Record<string, string>)
        : await eventsApi.getUpcoming();
      setEvents(list);
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents(emptyFilters);
  }, [user]);

  const handleCategorySelect = (category: string) => {
    const next = { ...filters, category };
    setFilters(next);
    loadEvents(next);
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    loadEvents(emptyFilters);
  };

  const handleBookClick = (ev: EventItem) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSelectedEvent(ev);
  };

  const handleConfirmBooking = async (tickets: number) => {
    if (!selectedEvent) return;
    try {
      await bookingsApi.book(selectedEvent.id, tickets);
      setBanner({
        type: 'success',
        text: `Booked ${tickets} ticket(s) for ${selectedEvent.name}!`,
      });
      setSelectedEvent(null);
      loadEvents(filters);
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Compact Modern Hero */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold">
              <Ticket className="w-3.5 h-3.5" />
              <span>Real-time Seat Inventory • Instant INR Booking</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Book live events with{' '}
              <span className="text-indigo-600">zero double-booking</span> and instant control.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              Discover concerts, tech summits, cricket clashes, and theatre across India. Pick
              your seats below and confirm in seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {user ? (
                <>
                  <a
                    href="#upcoming-events"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition"
                  >
                    Browse &amp; Book Below
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <Link
                    to="/bookings"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-slate-50 text-slate-800 font-semibold rounded-xl border border-slate-300 transition"
                  >
                    My Bookings
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition"
                  >
                    Get Started Free
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-slate-50 text-slate-800 font-semibold rounded-xl border border-slate-300 transition"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Interactive Featured Pass Card */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-indigo-400 font-semibold">
                    Featured Pass
                  </p>
                  <h2 className="text-xl font-bold mt-0.5">Global Tech &amp; AI Summit 2027</h2>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 text-xs font-semibold">
                  LIVE
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-400 text-xs">Venue</p>
                  <p className="font-medium mt-0.5">Jio World Centre, Mumbai</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Event Code</p>
                  <p className="font-mono font-medium mt-0.5">EVT-CONF-101</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Tickets</p>
                  <p className="font-medium mt-0.5">Instant Confirmation</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Starting From</p>
                  <p className="font-semibold text-indigo-300 mt-0.5">₹799.00</p>
                </div>
              </div>

              <div className="pt-4 border-t border-dashed border-slate-700 flex items-center justify-between text-xs text-slate-400">
                <span>Protected by Atomic Transactions</span>
                <span className="text-white font-medium">Zero Overbooking</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Interactive Events Marketplace right on Landing Page */}
      <section id="upcoming-events" className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Upcoming Events</h2>
            <p className="text-slate-600 mt-1 text-sm">
              {user
                ? 'Select any event below to book tickets instantly.'
                : 'Preview upcoming events — sign in or register to lock your seats.'}
            </p>
          </div>

          {/* Interactive Category Pills */}
          <div className="flex flex-wrap gap-2">
            {categoryPills.map((pill) => {
              const Icon = pill.icon;
              const active = filters.category === pill.id;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => handleCategorySelect(pill.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {banner && (
          <div
            className={`mb-4 p-3.5 rounded-xl border text-sm flex items-center gap-2 ${
              banner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        <SearchBar
          filters={filters}
          onChange={setFilters}
          onSearch={() => loadEvents()}
          onReset={handleReset}
        />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse p-5"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-500">
            No upcoming events match your search.{' '}
            <button
              type="button"
              onClick={handleReset}
              className="text-indigo-600 font-semibold hover:underline ml-1"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                onBookClick={handleBookClick}
                bookLabel={user ? 'Book' : 'Sign in to Book'}
              />
            ))}
          </div>
        )}
      </section>

      {/* Reliability Guarantees */}
      <section className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex gap-4">
            <Lock className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900">Concurrency Safe</h3>
              <p className="text-sm text-slate-600 mt-1">
                Atomic seat locking inside database transactions prevents overbooking under
                simultaneous checkouts.
              </p>
            </div>
          </div>
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex gap-4">
            <RefreshCw className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900">Pre-Event Cancellation</h3>
              <p className="text-sm text-slate-600 mt-1">
                Cancel confirmed tickets anytime before the event starts and seats return to the
                pool immediately.
              </p>
            </div>
          </div>
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex gap-4">
            <ShieldCheck className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900">Admin Controls</h3>
              <p className="text-sm text-slate-600 mt-1">
                Role-protected admin console to create, edit, delete events, and top up seat
                capacity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <CalendarCheck className="w-4 h-4 text-indigo-600" />
            <span>Eventify</span>
          </div>
          <p>Built with TDD • Node.js, Express, Prisma, React &amp; Tailwind CSS</p>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/bookings" className="text-indigo-600 hover:underline font-medium">
                My Bookings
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

      {selectedEvent && (
        <BookModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleConfirmBooking}
        />
      )}
    </div>
  );
}
