import { Calendar, Flame, MapPin, Ticket } from 'lucide-react';
import { EventItem } from '../types';

interface Props {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
  bookLabel?: string;
}

const categoryStyles: Record<string, string> = {
  concert: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  conference: 'bg-sky-50 text-sky-700 border-sky-200',
  sports: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  theatre: 'bg-amber-50 text-amber-700 border-amber-200',
};

export function EventCard({ event, onBookClick, bookLabel }: Props) {
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isSellingFast = !isSoldOut && event.seatsAvailable <= 25;
  const disabled = isPast || isSoldOut;
  const booked = event.bookedSeats ?? 0;
  const totalCapacity = Math.max(1, booked + event.seatsAvailable);
  const fillPercent = Math.min(100, Math.round((booked / totalCapacity) * 100));

  const badgeStyle =
    categoryStyles[event.category.toLowerCase()] ||
    'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`text-xs font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full border ${badgeStyle}`}
          >
            {event.category}
          </span>
          <div className="flex items-center gap-2">
            {isSellingFast && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                <Flame className="w-3 h-3" />
                Selling Fast
              </span>
            )}
            <span className="text-xs text-slate-400 font-mono">{event.code}</span>
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors">
          {event.name}
        </h3>

        <div className="space-y-2 text-sm text-slate-600 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              {new Date(event.dateTime).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>

        {/* Live Booking & Seat Availability Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-indigo-700">{booked} booked</span>
            <span className={isSoldOut ? 'text-red-600 font-semibold' : 'text-slate-500'}>
              {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} seats left`}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isSoldOut
                  ? 'bg-red-500 w-full'
                  : isSellingFast
                    ? 'bg-orange-500'
                    : 'bg-indigo-600'
              }`}
              style={{ width: isSoldOut ? '100%' : `${Math.max(4, fillPercent)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-[11px] uppercase tracking-wide text-slate-400 block">
            Per Ticket
          </span>
          <p className="text-xl font-extrabold text-slate-900">₹{event.price.toFixed(2)}</p>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onBookClick(event)}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
            disabled
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
          }`}
        >
          <Ticket className="w-4 h-4" />
          {isSoldOut ? 'Sold Out' : isPast ? 'Started' : bookLabel || 'Book'}
        </button>
      </div>
    </div>
  );
}
