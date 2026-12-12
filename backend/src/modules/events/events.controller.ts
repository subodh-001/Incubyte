import { Request, Response, NextFunction } from 'express';
import { BadRequestError } from '../../errors/AppError';
import { EventsService } from './events.service';
import { SearchEventsFilter } from './events.schema';

export class EventsController {
  constructor(private readonly eventsService = new EventsService()) {}

  listUpcoming = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const events = await this.eventsService.listUpcoming();
      res.json({ events });
    } catch (err) {
      next(err);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, venue, category, startDate, endDate, minPrice, maxPrice } = req.query;
      const filter: SearchEventsFilter = {
        name: typeof name === 'string' && name.trim() ? name.trim() : undefined,
        venue: typeof venue === 'string' && venue.trim() ? venue.trim() : undefined,
        category: typeof category === 'string' && category.trim() ? category.trim() : undefined,
        startDate: typeof startDate === 'string' && startDate.trim() ? startDate.trim() : undefined,
        endDate: typeof endDate === 'string' && endDate.trim() ? endDate.trim() : undefined,
        minPrice:
          typeof minPrice === 'string' && minPrice.trim() !== '' && !Number.isNaN(Number(minPrice))
            ? Number(minPrice)
            : undefined,
        maxPrice:
          typeof maxPrice === 'string' && maxPrice.trim() !== '' && !Number.isNaN(Number(maxPrice))
            ? Number(maxPrice)
            : undefined,
      };
      const events = await this.eventsService.searchEvents(filter);
      res.json({ events });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const event = await this.eventsService.createEvent(req.body);
      res.status(201).json({ event });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new BadRequestError('Invalid event ID');
      }
      const event = await this.eventsService.updateEvent(id, req.body);
      res.json({ event });
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new BadRequestError('Invalid event ID');
      }
      await this.eventsService.deleteEvent(id);
      res.json({ message: 'Event deleted successfully' });
    } catch (err) {
      next(err);
    }
  };
}
