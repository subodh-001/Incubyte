import { Calendar, MapPin } from 'lucide-react';
import { EventItem } from '../types';

interface Props {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, onBookClick }: Props) {
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const disabled = isPast || isSoldOut;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between hover:shadow-md transition">
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
            {event.category}
          </span>
          <span className="text-xs text-slate-400 font-mono">{event.code}</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">{event.name}</h3>
        <div className="space-y-1.5 text-sm text-slate-600 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>{new Date(event.dateTime).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <div>
          <p className="text-lg font-bold text-slate-900">${event.price.toFixed(2)}</p>
          <p className="text-xs text-slate-500">
            {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} seats left`}
          </p>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onBookClick(event)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            disabled
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white'
          }`}
        >
          {isSoldOut ? 'Sold Out' : isPast ? 'Started' : 'Book'}
        </button>
      </div>
    </div>
  );
}

