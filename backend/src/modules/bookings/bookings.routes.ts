import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { BookingsController } from './bookings.controller';
import { addSeatsSchema, bookTicketsSchema } from './bookings.schema';

export function createBookingsRouter(): Router {
  const router = Router();
  const controller = new BookingsController();

  router.use(authenticate);

  router.post(
    '/events/:id/add-seats',
    requireAdmin,
    validateBody(addSeatsSchema),
    controller.addSeats
  );
  router.post('/events/:id/book', validateBody(bookTicketsSchema), controller.book);
  router.get('/bookings/me', controller.myBookings);
  router.post('/bookings/:id/cancel', controller.cancel);

  return router;
}
