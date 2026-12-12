import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { bookingsApi, eventsApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { AdminBookingItem, AdminSummary, EventItem } from '../types';

const inputClass =
  'w-full px-3 py-2 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-sm text-[#171614] focus:bg-white focus:border-[#171614]/40 focus:outline-none';

export function AdminDashboard() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [adminBookings, setAdminBookings] = useState<AdminBookingItem[]>([]);
  const [summary, setSummary] = useState<AdminSummary>({
    totalBookings: 0,
    confirmedTickets: 0,
    totalRevenue: 0,
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [seatInputs, setSeatInputs] = useState<Record<number, string>>({});
  const [form, setForm] = useState({
    code: '',
    name: '',
    venue: '',
    category: 'concert',
    dateTime: '',
    price: '799',
    seatsAvailable: '100',
  });

  const loadData = async () => {
    try {
      const [eventList, bookingData] = await Promise.all([
        eventsApi.getUpcoming(),
        bookingsApi.getAdminBookings(),
      ]);
      setEvents(eventList);
      setAdminBookings(bookingData.bookings);
      setSummary(bookingData.summary);
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        code: form.code,
        name: form.name,
        venue: form.venue,
        category: form.category,
        dateTime: new Date(form.dateTime).toISOString(),
        price: Number(form.price),
        seatsAvailable: Number(form.seatsAvailable),
      };

      if (editingId) {
        await eventsApi.update(editingId, payload);
        setMessage({ type: 'success', text: 'Event updated' });
      } else {
        await eventsApi.create(payload);
        setMessage({ type: 'success', text: 'Event created' });
      }

      setEditingId(null);
      setForm({
        code: '',
        name: '',
        venue: '',
        category: 'concert',
        dateTime: '',
        price: '799',
        seatsAvailable: '100',
      });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) {
      return;
    }
    try {
      await eventsApi.remove(id);
      setMessage({ type: 'success', text: 'Event deleted' });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleAddSeats = async (id: number) => {
    const seats = Number(seatInputs[id] || 0);
    if (seats < 1) return;
    try {
      await eventsApi.addSeats(id, seats);
      setMessage({ type: 'success', text: `Added ${seats} seats` });
      setSeatInputs((prev) => ({ ...prev, [id]: '' }));
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const totalSeatsLeft = events.reduce((acc, ev) => acc + ev.seatsAvailable, 0);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[#171614]">Admin box office</h1>
        <p className="text-sm text-[#5C5852] mt-1">
          Create events, monitor sold vs. remaining seats, add capacity, and review customer bookings
        </p>
      </div>

      {/* Live KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#171614]/12">
          <span className="text-xs text-[#5C5852]">Upcoming events</span>
          <p className="text-2xl font-semibold text-[#171614] tabular-nums mt-1">
            {events.length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#171614]/12">
          <span className="text-xs text-[#5C5852]">Tickets sold</span>
          <p className="text-2xl font-semibold text-[#C84323] tabular-nums mt-1">
            {summary.confirmedTickets}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#171614]/12">
          <span className="text-xs text-[#5C5852]">Seats available</span>
          <p className="text-2xl font-semibold text-[#171614] tabular-nums mt-1">
            {totalSeatsLeft}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#171614]/12">
          <span className="text-xs text-[#5C5852]">Box-office revenue</span>
          <p className="text-2xl font-semibold text-[#15803D] tabular-nums mt-1">
            ₹{summary.totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg border text-sm ${
            message.type === 'success'
              ? 'bg-[#15803D]/10 border-[#15803D]/25 text-[#14532D]'
              : 'bg-[#B42318]/10 border-[#B42318]/25 text-[#7A271A]'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create / Edit Event Form */}
        <div className="bg-white p-6 rounded-xl border border-[#171614]/12 h-fit">
          <h2 className="text-base font-semibold text-[#171614] mb-4">
            {editingId ? 'Edit event' : 'Create event'}
          </h2>
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#5C5852] mb-1">Event code</label>
              <input
                type="text"
                required
                placeholder="EVT-101"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5852] mb-1">Event name</label>
              <input
                type="text"
                required
                placeholder="Mumbai Indie Night"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5852] mb-1">Venue</label>
              <input
                type="text"
                required
                placeholder="NSCI Dome, Mumbai"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5852] mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5852] mb-1">Date &amp; time</label>
              <input
                type="datetime-local"
                required
                value={form.dateTime}
                onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-[#5C5852] mb-1">Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C5852] mb-1">Total seats</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.seatsAvailable}
                  onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-1.5 bg-[#C84323] hover:bg-[#AD3619] text-white py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                {editingId ? 'Update event' : 'Create event'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="px-3 py-2 border border-[#171614]/15 rounded-lg text-sm text-[#5C5852]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Events Inventory Breakdown */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-base font-semibold text-[#171614]">
            Events inventory ({events.length})
          </h2>
          {events.map((ev) => {
            const sold = ev.bookedSeats ?? 0;
            const totalCapacity = sold + ev.seatsAvailable;
            return (
              <div
                key={ev.id}
                className="bg-white p-4 rounded-xl border border-[#171614]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-[#847F77]">{ev.code}</span>
                    <h3 className="font-semibold text-[#171614]">{ev.name}</h3>
                  </div>
                  <p className="text-xs text-[#5C5852] mt-1 tabular-nums">
                    {ev.venue} • ₹{ev.price.toLocaleString('en-IN')} per ticket
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs tabular-nums">
                    <span className="px-2 py-0.5 rounded bg-[#C84323]/10 text-[#C84323] font-medium">
                      {sold} sold
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#15803D]/10 text-[#15803D] font-medium">
                      {ev.seatsAvailable} available
                    </span>
                    <span className="text-[#5C5852]">{totalCapacity} total capacity</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    placeholder="+Seats"
                    value={seatInputs[ev.id] || ''}
                    onChange={(e) =>
                      setSeatInputs((prev) => ({ ...prev, [ev.id]: e.target.value }))
                    }
                    className="w-20 px-2 py-1 bg-[#F7F5F0] border border-[#171614]/15 rounded text-xs tabular-nums"
                  />
                  <button
                    onClick={() => handleAddSeats(ev.id)}
                    className="px-2.5 py-1 bg-[#EDEAE2] hover:bg-[#E1DDD3] text-[#171614] rounded text-xs font-medium transition-colors"
                  >
                    Add seats
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(ev.id);
                      setForm({
                        code: ev.code,
                        name: ev.name,
                        venue: ev.venue,
                        category: ev.category,
                        dateTime: ev.dateTime.slice(0, 16),
                        price: String(ev.price),
                        seatsAvailable: String(ev.seatsAvailable),
                      });
                    }}
                    className="p-1.5 text-[#5C5852] hover:text-[#171614] rounded transition-colors"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    onClick={() => handleDelete(ev.id, ev.name)}
                    className="p-1.5 text-[#5C5852] hover:text-[#B42318] rounded transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Bookings Ledger */}
      <div className="bg-white rounded-xl border border-[#171614]/12 overflow-hidden">
        <div className="px-6 py-4 border-b border-[#171614]/10 flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#171614]">Customer bookings ledger</h2>
          <span className="text-xs text-[#5C5852] tabular-nums">
            {adminBookings.length} record(s)
          </span>
        </div>
        {adminBookings.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5C5852]">
            No ticket bookings have been made yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F7F5F0] text-xs text-[#5C5852] border-b border-[#171614]/10">
                <tr>
                  <th className="px-6 py-3 font-medium">Customer</th>
                  <th className="px-6 py-3 font-medium">Event</th>
                  <th className="px-6 py-3 font-medium text-right">Tickets</th>
                  <th className="px-6 py-3 font-medium text-right">Total</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Booked on</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171614]/10">
                {adminBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F7F5F0]/60">
                    <td className="px-6 py-3">
                      <div className="font-medium text-[#171614]">{b.user.name}</div>
                      <div className="text-xs text-[#5C5852]">{b.user.email}</div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="text-[#171614]">{b.event.name}</div>
                      <div className="font-mono text-xs text-[#847F77]">{b.event.code}</div>
                    </td>
                    <td className="px-6 py-3 text-right tabular-nums">{b.tickets}</td>
                    <td className="px-6 py-3 text-right tabular-nums font-medium">
                      ₹{b.totalPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-medium ${
                          b.status === 'CONFIRMED'
                            ? 'bg-[#15803D]/10 text-[#15803D]'
                            : 'bg-[#EDEAE2] text-[#5C5852]'
                        }`}
                      >
                        {b.status === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right text-xs text-[#5C5852] tabular-nums">
                      {new Date(b.bookedAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
