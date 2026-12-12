import React, { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { EventItem } from '../types';

interface Props {
  event: EventItem;
  onClose: () => void;
  onConfirm: (tickets: number) => Promise<void>;
}

export function BookModal({ event, onClose, onConfirm }: Props) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const isInvalid =
    !Number.isInteger(tickets) || tickets < 1 || tickets > event.seatsAvailable;

  const presets = [1, 2, 3, 5].filter((n) => n <= event.seatsAvailable);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isInvalid) return;
    setSubmitting(true);
    try {
      await onConfirm(tickets);
    } finally {
      setSubmitting(false);
    }
  };

  const totalAmount = event.price * (Number.isFinite(tickets) ? tickets : 0);

  return (
    <div className="fixed inset-0 bg-[#171614]/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#171614]/12">
        <div className="flex items-start justify-between mb-5">
          <div>
            <span className="font-mono text-xs text-[#847F77]">{event.code}</span>
            <h3 className="text-lg font-semibold text-[#171614] mt-0.5">{event.name}</h3>
            <p className="text-xs text-[#5C5852] mt-0.5">{event.venue}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#847F77] hover:text-[#171614] rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {presets.length > 0 && (
            <div>
              <span className="block text-xs font-medium text-[#5C5852] mb-2">Quick select</span>
              <div className="grid grid-cols-4 gap-2">
                {presets.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setTickets(n)}
                    className={`py-1.5 rounded-lg text-sm font-medium border tabular-nums transition-colors ${
                      tickets === n
                        ? 'bg-[#171614] text-[#F7F5F0] border-[#171614]'
                        : 'bg-white text-[#5C5852] border-[#171614]/15 hover:border-[#171614]/40'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="ticket-count"
              className="block text-sm font-medium text-[#171614] mb-1.5"
            >
              Number of Tickets (Max {event.seatsAvailable})
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="p-2.5 border border-[#171614]/15 rounded-lg hover:bg-[#F7F5F0] text-[#171614] transition-colors"
                aria-label="Decrease tickets"
              >
                <Minus className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <input
                id="ticket-count"
                type="number"
                min={1}
                max={event.seatsAvailable}
                step={1}
                required
                value={tickets}
                onChange={(e) => setTickets(Number(e.target.value))}
                className="flex-1 text-center font-medium tabular-nums px-3 py-2 border border-[#171614]/15 rounded-lg focus:outline-none focus:border-[#171614]"
              />
              <button
                type="button"
                onClick={() =>
                  setTickets((prev) => Math.min(event.seatsAvailable, prev + 1))
                }
                className="p-2.5 border border-[#171614]/15 rounded-lg hover:bg-[#F7F5F0] text-[#171614] transition-colors"
                aria-label="Increase tickets"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            {isInvalid && (
              <p className="mt-1.5 text-xs text-[#B42318]">
                Enter a whole number between 1 and {event.seatsAvailable}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-sm bg-[#F7F5F0] p-4 rounded-xl border border-[#171614]/10">
            <span className="text-[#5C5852] tabular-nums">
              Total ({Number.isFinite(tickets) ? tickets : 0}x ₹{event.price.toLocaleString('en-IN')})
            </span>
            <span className="text-lg font-semibold text-[#171614] tabular-nums">
              ₹{totalAmount.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-[#171614]/15 rounded-lg text-sm font-medium text-[#5C5852] hover:bg-[#F7F5F0] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isInvalid}
              className="flex-1 py-2.5 bg-[#C84323] hover:bg-[#AD3619] text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
