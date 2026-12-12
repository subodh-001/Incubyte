import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { eventsApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { EventItem } from '../types';

const inputClass =
  'w-full px-3 py-2 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-sm text-[#171614] focus:bg-white focus:border-[#171614]/40 focus:outline-none';

export function AdminDashboard() {
  const [events, setEvents] = useState<EventItem[]>([]);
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

  const loadEvents = async () => {
    try {
      setEvents(await eventsApi.getUpcoming());
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  useEffect(() => {
    loadEvents();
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
      loadEvents();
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
      loadEvents();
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
      loadEvents();
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-[#171614]">Admin box office</h1>
        <p className="text-sm text-[#5C5852] mt-1">Manage event listings and seat capacity</p>
      </div>

      {message && (
        <div
          className={`mb-4 p-3 rounded-lg border text-sm ${
            message.type === 'success'
              ? 'bg-[#15803D]/10 border-[#15803D]/25 text-[#14532D]'
              : 'bg-[#B42318]/10 border-[#B42318]/25 text-[#7A271A]'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl border border-[#171614]/12 h-fit">
          <h2 className="text-base font-semibold text-[#171614] mb-4">
            {editingId ? 'Edit event' : 'Create event'}
          </h2>
          <form onSubmit={handleSave} className="space-y-3">
            <input
              type="text"
              required
              placeholder="Event code (e.g. EVT-101)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className={`${inputClass} font-mono`}
            />
            <input
              type="text"
              required
              placeholder="Event name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
            <input
              type="text"
              required
              placeholder="Venue"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className={inputClass}
            />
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
            <input
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              className={`${inputClass} tabular-nums`}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="Price (₹)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
              <input
                type="number"
                min="0"
                required
                placeholder="Seats"
                value={form.seatsAvailable}
                onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-1.5 bg-[#C84323] hover:bg-[#AD3619] text-white py-2 rounded-lg text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                {editingId ? 'Update' : 'Create'}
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

        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-base font-semibold text-[#171614]">Manage events</h2>
          {events.map((ev) => (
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
                  {ev.venue} • ₹{ev.price.toLocaleString('en-IN')} •{' '}
                  <span className="text-[#171614] font-medium">{ev.bookedSeats ?? 0} booked</span>{' '}
                  • {ev.seatsAvailable} left
                </p>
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
                  Add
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
          ))}
        </div>
      </div>
    </div>
  );
}
