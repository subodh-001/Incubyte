import { z } from 'zod';

export const createEventSchema = z.object({
  code: z.string().trim().min(1, 'Event code is required').max(50),
  name: z.string().trim().min(1, 'Event name is required').max(200),
  venue: z.string().trim().min(1, 'Venue is required').max(200),
  category: z.string().trim().min(1, 'Category is required').max(100),
  dateTime: z.string().refine((val) => !Number.isNaN(Date.parse(val)), 'Valid ISO dateTime is required'),
  price: z.number().min(0, 'Price must be non-negative'),
  seatsAvailable: z.number().int().min(0, 'Seats available must be a non-negative integer'),
});

export const updateEventSchema = createEventSchema.partial();

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export interface SearchEventsFilter {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}
