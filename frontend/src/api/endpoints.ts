import { apiClient } from './client';
import { BookingItem, EventItem, User } from '../types';

export const authApi = {
  sendOtp: async (email: string) => {
    const { data } = await apiClient.post<{ message: string; devOtp?: string }>('/auth/send-otp', {
      email,
    });
    return data;
  },
  verifyOtp: async (email: string, otp: string) => {
    const { data } = await apiClient.post<{ verified: boolean; verificationToken: string }>(
      '/auth/verify-otp',
      { email, otp }
    );
    return data;
  },
  register: async (payload: {
    name: string;
    email: string;
    password: string;
    verificationToken?: string;
  }) => {
    const { data } = await apiClient.post<{ token: string; user: User }>('/auth/register', payload);
    return data;
  },
  login: async (payload: { email: string; password: string }) => {
    const { data } = await apiClient.post<{ token: string; user: User }>('/auth/login', payload);
    return data;
  },
  forgotPassword: async (email: string) => {
    const { data } = await apiClient.post<{ message: string; devOtp?: string }>(
      '/auth/forgot-password',
      { email }
    );
    return data;
  },
  resetPassword: async (payload: { email: string; otp: string; newPassword: string }) => {
    const { data } = await apiClient.post<{ message: string }>('/auth/reset-password', payload);
    return data;
  },
  getProfile: async () => {
    const { data } = await apiClient.get<{
      user: User;
      stats: import('../types').ProfileStats;
    }>('/auth/me');
    return data;
  },
  updateProfile: async (payload: {
    name?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => {
    const { data } = await apiClient.put<{ user: User }>('/auth/me', payload);
    return data.user;
  },
};

export const eventsApi = {
  getPublicUpcoming: async () => {
    const { data } = await apiClient.get<{ events: EventItem[] }>('/events/public');
    return data.events;
  },
  searchPublic: async (params: Record<string, string>) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v.trim() !== '')
    );
    const { data } = await apiClient.get<{ events: EventItem[] }>('/events/public/search', {
      params: cleanParams,
    });
    return data.events;
  },
  getUpcoming: async () => {
    const { data } = await apiClient.get<{ events: EventItem[] }>('/events');
    return data.events;
  },
  search: async (params: Record<string, string>) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v.trim() !== '')
    );
    const { data } = await apiClient.get<{ events: EventItem[] }>('/events/search', {
      params: cleanParams,
    });
    return data.events;
  },
  create: async (payload: Omit<EventItem, 'id'>) => {
    const { data } = await apiClient.post<{ event: EventItem }>('/events', payload);
    return data.event;
  },
  update: async (id: number, payload: Partial<Omit<EventItem, 'id'>>) => {
    const { data } = await apiClient.put<{ event: EventItem }>(`/events/${id}`, payload);
    return data.event;
  },
  remove: async (id: number) => {
    await apiClient.delete(`/events/${id}`);
  },
  addSeats: async (id: number, seats: number) => {
    const { data } = await apiClient.post<{ event: EventItem }>(`/events/${id}/add-seats`, {
      seats,
    });
    return data.event;
  },
};

export const bookingsApi = {
  book: async (eventId: number, tickets: number) => {
    const { data } = await apiClient.post<{ booking: BookingItem }>(`/events/${eventId}/book`, {
      tickets,
    });
    return data.booking;
  },
  getMyBookings: async () => {
    const { data } = await apiClient.get<{ bookings: BookingItem[] }>('/bookings/me');
    return data.bookings;
  },
  getAdminBookings: async () => {
    const { data } = await apiClient.get<{
      bookings: import('../types').AdminBookingItem[];
      summary: import('../types').AdminSummary;
    }>('/bookings/admin');
    return data;
  },
  cancel: async (bookingId: number) => {
    const { data } = await apiClient.post<{ booking: BookingItem }>(
      `/bookings/${bookingId}/cancel`
    );
    return data.booking;
  },
};

