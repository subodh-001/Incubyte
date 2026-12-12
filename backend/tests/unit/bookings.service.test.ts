import { BookingsService } from '../../src/modules/bookings/bookings.service';
import { BookingsRepository } from '../../src/modules/bookings/bookings.repository';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../src/errors/AppError';
import { createTestEvent, createTestUser, resetDatabase } from '../helpers/db';

describe('BookingsService (unit)', () => {
  const repo = new BookingsRepository();

  beforeEach(async () => {
    await resetDatabase();
  });

  it('throws NotFoundError when booking non-existent event', async () => {
    const user = await createTestUser();
    const service = new BookingsService(repo);
    await expect(service.bookTickets(user.id, 99999, 1)).rejects.toThrow(NotFoundError);
  });

  it('rejects cancelling after event has started using injected clock', async () => {
    const user = await createTestUser();
    const eventTime = new Date('2026-06-10T18:00:00.000Z');
    const event = await createTestEvent({ dateTime: eventTime, seatsAvailable: 10 });

    const beforeStartClock = { now: () => new Date('2026-06-09T18:00:00.000Z') };
    const serviceBefore = new BookingsService(repo, beforeStartClock);
    const booking = await serviceBefore.bookTickets(user.id, event.id, 2);

    const afterStartClock = { now: () => new Date('2026-06-10T19:00:00.000Z') };
    const serviceAfter = new BookingsService(repo, afterStartClock);

    await expect(serviceAfter.cancelBooking(user.id, booking.id)).rejects.toThrow(BadRequestError);
  });

  it('throws ForbiddenError if another user tries to cancel, and ConflictError on double cancel', async () => {
    const u1 = await createTestUser({ email: 'u1@example.com' });
    const u2 = await createTestUser({ email: 'u2@example.com' });
    const event = await createTestEvent({
      dateTime: new Date(Date.now() + 86400000),
      seatsAvailable: 10,
    });

    const service = new BookingsService(repo);
    const booking = await service.bookTickets(u1.id, event.id, 2);

    await expect(service.cancelBooking(u2.id, booking.id)).rejects.toThrow(ForbiddenError);
    await service.cancelBooking(u1.id, booking.id);
    await expect(service.cancelBooking(u1.id, booking.id)).rejects.toThrow(ConflictError);
  });
});
