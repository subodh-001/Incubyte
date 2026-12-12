import { useEffect, useState } from 'react';
import { bookingsApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { BookingItem } from '../types';

export function MyBookings() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    try {
      setBookings(await bookingsApi.getMyBookings());
    } catch (err) {
      setMessage(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id: number) => {
    try {
      await bookingsApi.cancel(id);
      setMessage('Booking cancelled and seats returned.');
      loadBookings();
    } catch (err) {
      setMessage(extractErrorMessage(err));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-4">
      <h1 className="text-xl font-bold text-slate-900">My Bookings</h1>
      {message && (
        <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-sm">
          {message}
        </div>
      )}
      {loading ? (
        <p className="text-slate-500">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
          You have not booked any tickets yet.
        </div>
      ) : (
        bookings.map((b) => {
          const canCancel =
            b.status === 'CONFIRMED' && new Date(b.event.dateTime) > new Date();

          return (
            <div
              key={b.id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-slate-900">{b.event.name}</h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      b.status === 'CONFIRMED'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  {b.event.venue} • {new Date(b.event.dateTime).toLocaleString()}
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  {b.tickets} ticket(s) • Total: <strong>₹{b.totalPrice.toFixed(2)}</strong> • Booked{' '}
                  {new Date(b.bookedAt).toLocaleDateString()}
                </p>
              </div>
              {canCancel && (
                <button
                  onClick={() => handleCancel(b.id)}
                  className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition self-start sm:self-center"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

