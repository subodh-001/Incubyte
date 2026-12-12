import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldCheck,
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
  { id: '', label: 'All events' },
  { id: 'concert', label: 'Concert' },
  { id: 'conference', label: 'Conference' },
  { id: 'sports', label: 'Sports' },
  { id: 'theatre', label: 'Theatre' },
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

export function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [featuredEvent, setFeaturedEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadEvents = async (activeFilters: SearchFilters = filters) => {
    if (
      activeFilters.minPrice &&
      activeFilters.maxPrice &&
      Number(activeFilters.minPrice) > Number(activeFilters.maxPrice)
    ) {
      setBanner({ type: 'error', text: 'Minimum price cannot be greater than maximum price' });
      return;
    }

    if (
      activeFilters.startDate &&
      activeFilters.endDate &&
      new Date(activeFilters.startDate) > new Date(activeFilters.endDate)
    ) {
      setBanner({ type: 'error', text: 'Start date cannot be after end date' });
      return;
    }

    setBanner(null);
    setLoading(true);
    try {
      const hasFilters = Object.values(activeFilters).some((v) => v.trim() !== '');
      const list = user
        ? hasFilters
          ? await eventsApi.search(activeFilters as unknown as Record<string, string>)
          : await eventsApi.getUpcoming()
        : hasFilters
          ? await eventsApi.searchPublic(activeFilters as unknown as Record<string, string>)
          : await eventsApi.getPublicUpcoming();

      setEvents(list);
      if (!hasFilters) {
        setFeaturedEvent(list[0] ?? null);
      }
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
        text: `Confirmed ${tickets} ticket(s) for ${selectedEvent.name}`,
      });
      setSelectedEvent(null);
      loadEvents(filters);
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const featuredBooked = featuredEvent?.bookedSeats ?? 0;
  const featuredTotal = featuredEvent ? featuredBooked + featuredEvent.seatsAvailable : 0;

  return (
    <div className="bg-[#F7F5F0] text-[#171614]">
      {/* Editorial Box-Office Hero */}
      <section className="border-b border-[#171614]/10">
        <div className="max-w-6xl mx-auto px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-mono text-xs text-[#5C5852]">Live Event Box Office</p>

            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#171614] leading-[1.12]">
              Reserve seats for concerts, tech summits, sports, and theatre across India
            </h1>

            <p className="text-base text-[#5C5852] max-w-xl leading-relaxed">
              Every seat count updates live from the database as tickets are booked or cancelled.
              Pick a show below, choose your ticket count, and lock your seats at the listed price.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              {user ? (
                <>
                  <a
                    href="#upcoming-events"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C84323] hover:bg-[#AD3619] text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    Browse upcoming events
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                  <Link
                    to="/bookings"
                    className="text-sm font-medium text-[#171614] hover:text-[#C84323] transition-colors"
                  >
                    View my bookings
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C84323] hover:bg-[#AD3619] text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    Get started
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </Link>
                  <Link
                    to="/login"
                    className="text-sm font-medium text-[#171614] hover:text-[#C84323] transition-colors"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Live Featured Event Ticket Stub from Database */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl border border-[#171614]/15 shadow-[0_6px_24px_rgba(23,22,20,0.06)]">
              <div className="p-6">
                {featuredEvent ? (
                  <>
                    <div className="flex items-center justify-between border-b border-[#171614]/10 pb-4 mb-4">
                      <div>
                        <span className="font-mono text-xs text-[#847F77]">Next upcoming</span>
                        <h2 className="text-lg font-semibold text-[#171614] mt-0.5">
                          {featuredEvent.name}
                        </h2>
                      </div>
                      <span
                        className={`font-mono text-xs px-2 py-1 rounded ${
                          featuredEvent.seatsAvailable > 0
                            ? 'bg-[#15803D]/10 text-[#15803D]'
                            : 'bg-[#B42318]/10 text-[#B42318]'
                        }`}
                      >
                        {featuredEvent.seatsAvailable > 0 ? 'Available' : 'Sold out'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-xs text-[#847F77] block">Venue</span>
                        <span className="font-medium text-[#171614]">{featuredEvent.venue}</span>
                      </div>
                      <div>
                        <span className="text-xs text-[#847F77] block">Event code</span>
                        <span className="font-mono text-[#171614]">{featuredEvent.code}</span>
                      </div>
                      <div>
                        <span className="text-xs text-[#847F77] block">Booked / capacity</span>
                        <span className="tabular-nums font-medium text-[#171614]">
                          {featuredBooked} / {featuredTotal}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-[#847F77] block">Ticket price</span>
                        <span className="tabular-nums font-semibold text-[#C84323]">
                          ₹{featuredEvent.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-6 text-center text-sm text-[#5C5852]">
                    No upcoming events published yet
                  </div>
                )}
              </div>

              <div className="relative flex items-center px-3">
                <span className="w-3 h-6 -ml-3 rounded-r-full bg-[#F7F5F0] border-y border-r border-[#171614]/15" />
                <div className="flex-1 border-t border-dashed border-[#171614]/20" />
                <span className="w-3 h-6 -mr-3 rounded-l-full bg-[#F7F5F0] border-y border-l border-[#171614]/15" />
              </div>

              <div className="px-6 py-4 flex items-center justify-between text-xs text-[#5C5852]">
                <span className="font-mono">NO-OVERBOOK-LOCK</span>
                <span className="tabular-nums">Instant refund before start</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Upcoming Events Box Office */}
      <section id="upcoming-events" className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-[#171614]">Upcoming events</h2>
            <p className="text-sm text-[#5C5852] mt-1">
              {user
                ? 'Choose an event below to reserve tickets'
                : 'Live schedule from the box office — sign in to reserve seats'}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categoryPills.map((pill) => {
              const active = filters.category === pill.id;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => handleCategorySelect(pill.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-[#171614] text-[#F7F5F0] border-[#171614]'
                      : 'bg-white text-[#5C5852] border-[#171614]/12 hover:border-[#171614]/30'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        {banner && (
          <div
            className={`mb-4 p-3.5 rounded-lg border text-sm flex items-center gap-2 ${
              banner.type === 'success'
                ? 'bg-[#15803D]/10 border-[#15803D]/25 text-[#14532D]'
                : 'bg-[#B42318]/10 border-[#B42318]/25 text-[#7A271A]'
            }`}
          >
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            ) : (
              <XCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        <SearchBar
          filters={filters}
          onChange={setFilters}
          onSearch={(override) => loadEvents(override || filters)}
          onReset={handleReset}
        />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-60 rounded-xl bg-white border border-[#171614]/10 p-5"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-[#171614]/12 text-[#5C5852] text-sm">
            No upcoming events found.{' '}
            {Object.values(filters).some((v) => v.trim() !== '') && (
              <button
                type="button"
                onClick={handleReset}
                className="text-[#C84323] font-medium hover:underline ml-1"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                onBookClick={handleBookClick}
                bookLabel={user ? 'Book' : 'Sign in to book'}
              />
            ))}
          </div>
        )}
      </section>

      {/* Quiet Guarantees Strip */}
      <section className="border-t border-[#171614]/10 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex gap-3.5">
            <Lock className="w-4 h-4 text-[#5C5852] shrink-0 mt-1" strokeWidth={1.5} />
            <div>
              <h3 className="text-sm font-semibold text-[#171614]">Atomic seat locking</h3>
              <p className="text-sm text-[#5C5852] mt-1">
                Database transactions verify seat counts before decrementing inventory, preventing
                concurrent overbooking.
              </p>
            </div>
          </div>
          <div className="flex gap-3.5">
            <RefreshCw className="w-4 h-4 text-[#5C5852] shrink-0 mt-1" strokeWidth={1.5} />
            <div>
              <h3 className="text-sm font-semibold text-[#171614]">Pre-event cancellation</h3>
              <p className="text-sm text-[#5C5852] mt-1">
                Confirmed bookings can be cancelled anytime before event start, returning seats
                immediately.
              </p>
            </div>
          </div>
          <div className="flex gap-3.5">
            <ShieldCheck className="w-4 h-4 text-[#5C5852] shrink-0 mt-1" strokeWidth={1.5} />
            <div>
              <h3 className="text-sm font-semibold text-[#171614]">Admin inventory tools</h3>
              <p className="text-sm text-[#5C5852] mt-1">
                Role-restricted console to publish schedules, update details, and add extra seats.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#171614]/10 bg-[#F7F5F0]">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C5852]">
          <div className="flex items-center gap-2 font-medium text-[#171614]">
            <CalendarCheck className="w-4 h-4 text-[#C84323]" strokeWidth={1.5} />
            <span>Eventify</span>
          </div>
          <p>Event Ticket Booking System</p>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/bookings" className="text-[#171614] hover:underline font-medium">
                My bookings
              </Link>
            ) : (
              <>
                <Link to="/login" className="hover:text-[#171614]">
                  Sign in
                </Link>
                <Link to="/register" className="text-[#171614] hover:underline font-medium">
                  Create account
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
