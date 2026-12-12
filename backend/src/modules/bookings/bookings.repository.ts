import { Booking, Event } from '@prisma/client';
import { prisma } from '../../config/db';
import { BadRequestError } from '../../errors/AppError';

export class BookingsRepository {
  async findEventById(eventId: number): Promise<Event | null> {
    return prisma.event.findUnique({ where: { id: eventId } });
  }

  async addSeats(eventId: number, seats: number): Promise<Event> {
    return prisma.event.update({
      where: { id: eventId },
      data: { seatsAvailable: { increment: seats } },
    });
  }

  async createBookingTransactional(
    userId: number,
    eventId: number,
    tickets: number,
    totalPrice: number,
    bookedAt: Date
  ): Promise<Booking> {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.event.updateMany({
        where: { id: eventId, seatsAvailable: { gte: tickets } },
        data: { seatsAvailable: { decrement: tickets } },
      });

      if (updated.count === 0) {
        throw new BadRequestError('Not enough seats available');
      }

      return tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          bookedAt,
          status: 'CONFIRMED',
        },
      });
    });
  }

  async findByUserId(userId: number) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  }

  async findAllForAdmin() {
    return prisma.booking.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        event: true,
      },
      orderBy: { bookedAt: 'desc' },
    });
  }

  async findByIdWithEvent(bookingId: number) {
    return prisma.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });
  }

  async cancelBookingTransactional(
    bookingId: number,
    eventId: number,
    tickets: number
  ): Promise<Booking> {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED' },
      });

      await tx.event.update({
        where: { id: eventId },
        data: { seatsAvailable: { increment: tickets } },
      });

      return booking;
    });
  }
}

