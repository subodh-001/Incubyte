import { Calendar, MapPin } from 'lucide-react';
import { EventItem } from '../types';

interface Props {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
  bookLabel?: string;
}

const categoryDot: Record<string, string> = {
  concert: 'bg-[#C84323]',
  conference: 'bg-[#2563EB]',
  sports: 'bg-[#15803D]',
  theatre: 'bg-[#B45309]',
};

const categoryLabel: Record<string, string> = {
  concert: 'Concert',
  conference: 'Conference',
  sports: 'Sports',
  theatre: 'Theatre',
};

export function EventCard({ event, onBookClick, bookLabel }: Props) {
  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable <= 0;
  const isSellingFast = !isSoldOut && event.seatsAvailable <= 25;
  const disabled = isPast || isSoldOut;
  const booked = event.bookedSeats ?? 0;
  const totalCapacity = Math.max(1, booked + event.seatsAvailable);
  const fillPercent = Math.min(100, Math.round((booked / totalCapacity) * 100));

  const catKey = event.category.toLowerCase();
  const dotColor = categoryDot[catKey] || 'bg-[#5C5852]';
  const catText = categoryLabel[catKey] || event.category;

  return (
    <article className="bg-white rounded-xl border border-[#171614]/12 shadow-[0_1px_2px_rgba(23,22,20,0.04)] hover:border-[#171614]/25 transition-colors flex flex-col justify-between">
      {/* Upper Ticket Body */}
      <div className="p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#5C5852]">
            <span className={`w-2 h-2 rounded-full ${dotColor}`} />
            {catText}
          </span>
          <span className="font-mono text-xs text-[#847F77]">{event.code}</span>
        </div>

        <h3 className="text-base font-semibold text-[#171614] leading-snug mb-3">
          {event.name}
        </h3>

        <div className="space-y-1.5 text-sm text-[#5C5852] mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#847F77] shrink-0" strokeWidth={1.5} />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#847F77] shrink-0" strokeWidth={1.5} />
            <span className="tabular-nums">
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

        {/* Live Booking & Seat Availability Meter */}
        <div>
          <div className="flex items-center justify-between text-xs tabular-nums mb-1.5">
            <span className="text-[#5C5852]">{booked} booked</span>
            <span
              className={
                isSoldOut
                  ? 'text-[#B42318] font-medium'
                  : isSellingFast
                    ? 'text-[#C84323] font-medium'
                    : 'text-[#5C5852]'
              }
            >
              {isSoldOut ? 'Sold out' : `${event.seatsAvailable} seats left`}
            </span>
          </div>
          <div className="w-full h-1 bg-[#EDEAE2] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                isSoldOut
                  ? 'bg-[#B42318]'
                  : isSellingFast
                    ? 'bg-[#C84323]'
                    : 'bg-[#171614]'
              }`}
              style={{ width: isSoldOut ? '100%' : `${Math.max(4, fillPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Perforated Ticket Tear Line */}
      <div className="relative flex items-center px-3">
        <span className="w-2.5 h-5 -ml-3 rounded-r-full bg-[#F7F5F0] border-y border-r border-[#171614]/12" />
        <div className="flex-1 border-t border-dashed border-[#171614]/15" />
        <span className="w-2.5 h-5 -mr-3 rounded-l-full bg-[#F7F5F0] border-y border-l border-[#171614]/12" />
      </div>

      {/* Ticket Stub Action Footer */}
      <div className="px-5 py-4 flex items-center justify-between">
        <div>
          <span className="text-xs text-[#847F77] block">Ticket price</span>
          <p className="text-lg font-semibold text-[#171614] tabular-nums">
            ₹{event.price.toLocaleString('en-IN')}
          </p>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onBookClick(event)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            disabled
              ? 'bg-[#EDEAE2] text-[#847F77] cursor-not-allowed'
              : 'bg-[#C84323] hover:bg-[#AD3619] text-white'
          }`}
        >
          {isSoldOut ? 'Sold Out' : isPast ? 'Started' : bookLabel || 'Book'}
        </button>
      </div>
    </article>
  );
}
