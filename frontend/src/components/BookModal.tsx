import React, { useState } from 'react';
import { Minus, Plus, Ticket, X } from 'lucide-react';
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

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Book Tickets</h3>
              <p className="text-xs text-slate-500">{event.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {presets.length > 0 && (
            <div>
              <span className="block text-xs font-medium text-slate-500 mb-2">Quick Select</span>
              <div className="flex gap-2">
                {presets.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setTickets(n)}
                    className={`flex-1 py-1.5 rounded-lg text-sm font-semibold border transition ${
                      tickets === n
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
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
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Number of Tickets (Max {event.seatsAvailable})
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                className="p-2.5 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                aria-label="Decrease tickets"
              >
                <Minus className="w-4 h-4" />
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
                className="flex-1 text-center font-semibold px-3 py-2 border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={() =>
                  setTickets((prev) => Math.min(event.seatsAvailable, prev + 1))
                }
                className="p-2.5 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                aria-label="Increase tickets"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {isInvalid && (
              <p className="mt-1 text-xs text-red-600">
                Enter a whole number between 1 and {event.seatsAvailable}.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-sm font-medium text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <span>Total Price ({Number.isFinite(tickets) ? tickets : 0}x)</span>
            <span className="text-lg font-extrabold text-indigo-600">
              ₹{(event.price * (Number.isFinite(tickets) ? tickets : 0)).toFixed(2)}
            </span>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isInvalid}
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
