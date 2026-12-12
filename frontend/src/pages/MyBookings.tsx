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
      setMessage('Booking cancelled and seats returned to availability');
      loadBookings();
    } catch (err) {
      setMessage(extractErrorMessage(err));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#171614]">My bookings</h1>
        <p className="text-sm text-[#5C5852] mt-1">Manage confirmed tickets and cancellations</p>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-[#171614]/5 border border-[#171614]/15 text-[#171614] text-sm">
          {message}
        </div>
      )}

      {loading ? (
        <p className="text-[#5C5852] text-sm">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-[#171614]/12 text-center text-[#5C5852] text-sm">
          You have not booked any tickets yet
        </div>
      ) : (
        bookings.map((b) => {
          const canCancel =
            b.status === 'CONFIRMED' && new Date(b.event.dateTime) > new Date();

          return (
            <div
              key={b.id}
              className="bg-white p-5 rounded-xl border border-[#171614]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="font-mono text-xs text-[#847F77]">{b.event.code}</span>
                  <h3 className="font-semibold text-[#171614]">{b.event.name}</h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded font-medium ${
                      b.status === 'CONFIRMED'
                        ? 'bg-[#15803D]/10 text-[#15803D]'
                        : 'bg-[#EDEAE2] text-[#5C5852]'
                    }`}
                  >
                    {b.status === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'}
                  </span>
                </div>
                <p className="text-sm text-[#5C5852]">
                  {b.event.venue} •{' '}
                  <span className="tabular-nums">
                    {new Date(b.event.dateTime).toLocaleString('en-IN')}
                  </span>
                </p>
                <p className="text-sm text-[#5C5852] mt-1 tabular-nums">
                  {b.tickets} ticket(s) • Total:{' '}
                  <strong className="text-[#171614]">
                    ₹{b.totalPrice.toLocaleString('en-IN')}
                  </strong>{' '}
                  • Booked {new Date(b.bookedAt).toLocaleDateString('en-IN')}
                </p>
              </div>
              {canCancel && (
                <button
                  onClick={() => handleCancel(b.id)}
                  className="px-4 py-2 text-sm font-medium text-[#B42318] bg-[#B42318]/8 hover:bg-[#B42318]/15 rounded-lg transition-colors self-start sm:self-center"
                >
                  Cancel booking
                </button>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
