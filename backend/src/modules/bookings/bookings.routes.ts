import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { BookingsController } from './bookings.controller';
import { addSeatsSchema, bookTicketsSchema } from './bookings.schema';

export function createBookingsRouter(): Router {
  const router = Router();
  const controller = new BookingsController();

  router.post(
    '/events/:id/add-seats',
    authenticate,
    requireAdmin,
    validateBody(addSeatsSchema),
    controller.addSeats
  );
  router.post('/events/:id/book', authenticate, validateBody(bookTicketsSchema), controller.book);
  router.get('/bookings/me', authenticate, controller.myBookings);
  router.get('/bookings/admin', authenticate, requireAdmin, controller.adminBookings);
  router.post('/bookings/:id/cancel', authenticate, controller.cancel);

  return router;
}
