import React, { useState } from 'react';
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
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
        <h3 className="text-lg font-bold text-slate-900 mb-1">Book Tickets</h3>
        <p className="text-sm text-slate-500 mb-4">{event.name}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="ticket-count"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Number of Tickets (Max {event.seatsAvailable})
            </label>
            <input
              id="ticket-count"
              type="number"
              min={1}
              max={event.seatsAvailable}
              step={1}
              required
              value={tickets}
              onChange={(e) => setTickets(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
            {isInvalid && (
              <p className="mt-1 text-xs text-red-600">
                Enter a whole number between 1 and {event.seatsAvailable}.
              </p>
            )}
          </div>
          <div className="flex justify-between text-sm font-medium text-slate-700 bg-slate-50 p-3 rounded-lg">
            <span>Total Price</span>
            <span>₹{(event.price * (Number.isFinite(tickets) ? tickets : 0)).toFixed(2)}</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 border border-slate-300 rounded-lg text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || isInvalid}
              className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
