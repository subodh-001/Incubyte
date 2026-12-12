import { Booking, Event } from '@prisma/client';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../errors/AppError';
import { Clock, systemClock } from '../../utils/clock';
import { BookingsRepository } from './bookings.repository';

export class BookingsService {
  constructor(
    private readonly repo = new BookingsRepository(),
    private readonly clock: Clock = systemClock
  ) {}

  async addSeats(eventId: number, seats: number): Promise<Event> {
    const event = await this.repo.findEventById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return this.repo.addSeats(eventId, seats);
  }

  async bookTickets(userId: number, eventId: number, tickets: number): Promise<Booking> {
    const event = await this.repo.findEventById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const now = this.clock.now();
    if (event.dateTime <= now) {
      throw new BadRequestError('Cannot book tickets for a past or ongoing event');
    }

    if (tickets > event.seatsAvailable) {
      throw new BadRequestError(`Only ${event.seatsAvailable} seats available`);
    }

    const totalPrice = Number((event.price * tickets).toFixed(2));
    return this.repo.createBookingTransactional(userId, eventId, tickets, totalPrice, now);
  }

  async getMyBookings(userId: number) {
    return this.repo.findByUserId(userId);
  }

  async getAdminBookings() {
    const bookings = await this.repo.findAllForAdmin();
    let confirmedTickets = 0;
    let totalRevenue = 0;

    for (const b of bookings) {
      if (b.status === 'CONFIRMED') {
        confirmedTickets += b.tickets;
        totalRevenue += b.totalPrice;
      }
    }

    return {
      bookings,
      summary: {
        totalBookings: bookings.length,
        confirmedTickets,
        totalRevenue: Number(totalRevenue.toFixed(2)),
      },
    };
  }

  async cancelBooking(userId: number, bookingId: number): Promise<Booking> {
    const booking = await this.repo.findByIdWithEvent(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    if (booking.userId !== userId) {
      throw new ForbiddenError('You can only cancel your own bookings');
    }

    if (booking.status === 'CANCELLED') {
      throw new ConflictError('Booking is already cancelled');
    }

    if (booking.event.dateTime <= this.clock.now()) {
      throw new BadRequestError('Cannot cancel a booking after the event has started');
    }

    return this.repo.cancelBookingTransactional(booking.id, booking.eventId, booking.tickets);
  }
}

