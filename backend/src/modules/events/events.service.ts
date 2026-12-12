import { Event } from '@prisma/client';
import { ConflictError, NotFoundError } from '../../errors/AppError';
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
    return this.repo.search(this.clock.now(), filter);
  }

  async createEvent(input: CreateEventInput): Promise<Event> {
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
    await this.repo.delete(id);
  }
}
