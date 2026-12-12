import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { bookingsApi, eventsApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { BookModal } from '../components/BookModal';
import { EventCard } from '../components/EventCard';
import { SearchBar, SearchFilters } from '../components/SearchBar';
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

export function Events() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters);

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
  }, []);

  const handleCategorySelect = (category: string) => {
    const next = { ...filters, category };
    setFilters(next);
    loadEvents(next);
  };

  const handleReset = () => {
    setFilters(emptyFilters);
    loadEvents(emptyFilters);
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

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#171614]">All upcoming events</h1>
          <p className="text-sm text-[#5C5852] mt-1">
            Search by name, venue, category, date, or budget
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
          className={`mb-4 p-3 rounded-lg border text-sm flex items-center gap-2 ${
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
        <p className="text-[#5C5852] text-center py-12 text-sm">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-[#171614]/12 text-[#5C5852] text-sm">
          No upcoming events found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev) => (
            <EventCard key={ev.id} event={ev} onBookClick={setSelectedEvent} />
          ))}
        </div>
      )}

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
