import { Event } from '@prisma/client';
import { BadRequestError, ConflictError, NotFoundError } from '../../errors/AppError';
import { Clock, systemClock } from '../../utils/clock';
import { EventsRepository } from './events.repository';
import { CreateEventInput, SearchEventsFilter, UpdateEventInput } from './events.schema';

export class EventsService {
  constructor(
    private readonly repo = new EventsRepository(),
    private readonly clock: Clock = systemClock
  ) {}

  async listUpcoming(): Promise<Event[]> {
    return this.repo.findUpcoming(this.clock.now());
  }

  async searchEvents(filter: SearchEventsFilter): Promise<Event[]> {
    if (
      filter.minPrice !== undefined &&
      filter.maxPrice !== undefined &&
      filter.minPrice > filter.maxPrice
    ) {
      throw new BadRequestError('minPrice cannot be greater than maxPrice');
    }

    if (filter.startDate && Number.isNaN(Date.parse(filter.startDate))) {
      throw new BadRequestError('Invalid startDate format');
    }
    if (filter.endDate && Number.isNaN(Date.parse(filter.endDate))) {
      throw new BadRequestError('Invalid endDate format');
    }
    if (
      filter.startDate &&
      filter.endDate &&
      new Date(filter.startDate) > new Date(filter.endDate)
    ) {
      throw new BadRequestError('startDate cannot be after endDate');
    }

    return this.repo.search(this.clock.now(), filter);
  }

  async createEvent(input: CreateEventInput): Promise<Event> {
    if (new Date(input.dateTime) <= this.clock.now()) {
      throw new BadRequestError('Event date and time must be in the future');
    }

    const existing = await this.repo.findByCode(input.code);
    if (existing) {
      throw new ConflictError(`Event code "${input.code}" already exists`);
    }
    return this.repo.create(input);
  }

  async updateEvent(id: number, input: UpdateEventInput): Promise<Event> {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    if (input.dateTime && new Date(input.dateTime) <= this.clock.now()) {
      throw new BadRequestError('Event date and time must be in the future');
    }

    if (input.code && input.code !== existing.code) {
      const duplicate = await this.repo.findByCode(input.code);
      if (duplicate) {
        throw new ConflictError(`Event code "${input.code}" already exists`);
      }
    }

    return this.repo.update(id, input);
  }

  async deleteEvent(id: number): Promise<void> {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    const activeBookings = await this.repo.countConfirmedBookings(id);
    if (activeBookings > 0) {
      throw new ConflictError('Cannot delete event with active confirmed bookings');
    }

    await this.repo.delete(id);
  }
}
