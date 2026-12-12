export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  emailVerified?: boolean;
  createdAt?: string;
}

export interface ProfileStats {
  totalBookings: number;
  activeTickets: number;
  totalSpent: number;
}

export interface EventItem {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seatsAvailable: number;
  bookedSeats?: number;
}

export interface BookingItem {
  id: number;
  userId: number;
  eventId: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'CONFIRMED' | 'CANCELLED';
  event: EventItem;
}

export interface AdminBookingItem extends BookingItem {
  user: {
    id: number;
    name: string;
    email: string;
  };
}

export interface AdminSummary {
  totalBookings: number;
  confirmedTickets: number;
  totalRevenue: number;
}

