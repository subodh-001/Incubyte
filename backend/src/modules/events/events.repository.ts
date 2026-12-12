import { Event, Prisma } from '@prisma/client';
import { prisma } from '../../config/db';
import { CreateEventInput, SearchEventsFilter, UpdateEventInput } from './events.schema';

export class EventsRepository {
  async findById(id: number): Promise<Event | null> {
    return prisma.event.findUnique({ where: { id } });
  }

  async findByCode(code: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { code } });
  }

  async findUpcoming(now: Date): Promise<Event[]> {
    return prisma.event.findMany({
      where: { dateTime: { gt: now } },
      orderBy: { dateTime: 'asc' },
    });
  }

  async search(now: Date, filter: SearchEventsFilter): Promise<Event[]> {
    const dateFilter: Prisma.DateTimeFilter = { gt: now };
    if (filter.startDate) {
      dateFilter.gte = new Date(filter.startDate);
    }
    if (filter.endDate) {
      dateFilter.lte = new Date(filter.endDate);
    }

    const priceFilter: Prisma.FloatFilter = {};
    if (filter.minPrice !== undefined) {
      priceFilter.gte = filter.minPrice;
    }
    if (filter.maxPrice !== undefined) {
      priceFilter.lte = filter.maxPrice;
    }

    const where: Prisma.EventWhereInput = {
      dateTime: dateFilter,
      ...(Object.keys(priceFilter).length > 0 ? { price: priceFilter } : {}),
    };

    const events = await prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });

    return events.filter((ev) => {
      if (filter.name && !ev.name.toLowerCase().includes(filter.name.toLowerCase())) {
        return false;
      }
      if (filter.venue && !ev.venue.toLowerCase().includes(filter.venue.toLowerCase())) {
        return false;
      }
      if (filter.category && ev.category.toLowerCase() !== filter.category.toLowerCase()) {
        return false;
      }
      return true;
    });
  }

  async create(data: CreateEventInput): Promise<Event> {
    return prisma.event.create({
      data: {
        code: data.code,
        name: data.name,
        venue: data.venue,
        category: data.category,
        dateTime: new Date(data.dateTime),
        price: data.price,
        seatsAvailable: data.seatsAvailable,
      },
    });
  }

  async update(id: number, data: UpdateEventInput): Promise<Event> {
    return prisma.event.update({
      where: { id },
      data: {
        ...(data.code !== undefined ? { code: data.code } : {}),
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.venue !== undefined ? { venue: data.venue } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.dateTime !== undefined ? { dateTime: new Date(data.dateTime) } : {}),
        ...(data.price !== undefined ? { price: data.price } : {}),
        ...(data.seatsAvailable !== undefined ? { seatsAvailable: data.seatsAvailable } : {}),
      },
    });
  }

  async countConfirmedBookings(eventId: number): Promise<number> {
    return prisma.booking.count({
      where: { eventId, status: 'CONFIRMED' },
    });
  }

  async delete(id: number): Promise<void> {
    await prisma.event.delete({ where: { id } });
  }
}

