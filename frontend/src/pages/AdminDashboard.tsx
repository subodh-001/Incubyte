import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { eventsApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { EventItem } from '../types';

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
    price: '50',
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
        setMessage({ type: 'success', text: 'Event updated successfully.' });
      } else {
        await eventsApi.create(payload);
        setMessage({ type: 'success', text: 'Event created successfully.' });
      }

      setEditingId(null);
      setForm({
        code: '',
        name: '',
        venue: '',
        category: 'concert',
        dateTime: '',
        price: '50',
        seatsAvailable: '100',
      });
      loadEvents();
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }
    try {
      await eventsApi.remove(id);
      setMessage({ type: 'success', text: 'Event deleted.' });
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
      setMessage({ type: 'success', text: `Added ${seats} seats.` });
      setSeatInputs((prev) => ({ ...prev, [id]: '' }));
      loadEvents();
    } catch (err) {
      setMessage({ type: 'error', text: extractErrorMessage(err) });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {message && (
        <div
          className={`mb-4 p-3 rounded-lg border text-sm ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            {editingId ? 'Edit Event' : 'Create New Event'}
          </h2>
          <form onSubmit={handleSave} className="space-y-3">
            <input
              type="text"
              required
              placeholder="Event Code (e.g. EVT-101)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              required
              placeholder="Event Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              required
              placeholder="Venue"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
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
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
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
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="number"
                min="0"
                required
                placeholder="Seats"
                value={form.seatsAvailable}
                onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Update' : 'Create'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">Manage Events</h2>
          {events.map((ev) => (
            <div
              key={ev.id}
              className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">{ev.code}</span>
                  <h3 className="font-bold text-slate-900">{ev.name}</h3>
                </div>
                <p className="text-xs text-slate-500">
                  {ev.venue} • ₹{ev.price} •{' '}
                  <span className="text-indigo-600 font-medium">{ev.bookedSeats ?? 0} booked</span>{' '}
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
                  className="w-20 px-2 py-1 border border-slate-300 rounded text-xs"
                />
                <button
                  onClick={() => handleAddSeats(ev.id)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded text-xs font-medium"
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
                  className="p-1.5 text-slate-600 hover:text-indigo-600 rounded"
                  title="Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(ev.id, ev.name)}
                  className="p-1.5 text-slate-600 hover:text-red-600 rounded"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

