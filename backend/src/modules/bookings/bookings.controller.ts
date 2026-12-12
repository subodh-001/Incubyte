import { Response, NextFunction } from 'express';
import { BadRequestError } from '../../errors/AppError';
import { AuthenticatedRequest } from '../../middleware/auth';
import { BookingsService } from './bookings.service';

export class BookingsController {
  constructor(private readonly bookingsService = new BookingsService()) {}

  addSeats = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const eventId = Number(req.params.id);
      if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new BadRequestError('Invalid event ID');
      }
      const event = await this.bookingsService.addSeats(eventId, req.body.seats);
      res.json({ event });
    } catch (err) {
      next(err);
    }
  };

  book = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const eventId = Number(req.params.id);
      if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new BadRequestError('Invalid event ID');
      }
      const booking = await this.bookingsService.bookTickets(
        req.user!.userId,
        eventId,
        req.body.tickets
      );
      res.status(201).json({ booking });
    } catch (err) {
      next(err);
    }
  };

  myBookings = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const bookings = await this.bookingsService.getMyBookings(req.user!.userId);
      res.json({ bookings });
    } catch (err) {
      next(err);
    }
  };

  adminBookings = async (
    _req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await this.bookingsService.getAdminBookings();
      res.json(result);
    } catch (err) {
      next(err);
    }
  };

  cancel = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const bookingId = Number(req.params.id);
      if (!Number.isInteger(bookingId) || bookingId <= 0) {
        throw new BadRequestError('Invalid booking ID');
      }
      const booking = await this.bookingsService.cancelBooking(req.user!.userId, bookingId);
      res.json({ booking });
    } catch (err) {
      next(err);
    }
  };
}

