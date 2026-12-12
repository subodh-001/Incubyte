import { EventsService } from '../../src/modules/events/events.service';
import { EventsRepository } from '../../src/modules/events/events.repository';
import { ConflictError, NotFoundError } from '../../src/errors/AppError';
import { createTestEvent, resetDatabase } from '../helpers/db';

describe('EventsService (unit)', () => {
  const fixedNow = new Date('2026-06-01T10:00:00.000Z');
  const service = new EventsService(new EventsRepository(), { now: () => fixedNow });

  beforeEach(async () => {
    await resetDatabase();
  });

  it('rejects duplicate event code on create', async () => {
    await createTestEvent({ code: 'DUP-1' });
    await expect(
      service.createEvent({
        code: 'DUP-1',
        name: 'Dup',
        venue: 'Hall',
        category: 'concert',
        dateTime: '2026-07-01T10:00:00.000Z',
        price: 20,
        seatsAvailable: 10,
      })
    ).rejects.toThrow(ConflictError);
  });

  it('throws NotFoundError when updating non-existent event', async () => {
    await expect(service.updateEvent(99999, { name: 'Nope' })).rejects.toThrow(NotFoundError);
  });

  it('throws NotFoundError when deleting non-existent event', async () => {
    await expect(service.deleteEvent(99999)).rejects.toThrow(NotFoundError);
  });
});
