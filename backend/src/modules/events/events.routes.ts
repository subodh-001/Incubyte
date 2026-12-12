import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { EventsController } from './events.controller';
import { createEventSchema, updateEventSchema } from './events.schema';

export function createEventsRouter(): Router {
  const router = Router();
  const controller = new EventsController();

  // Public read-only endpoints for the landing page
  router.get('/public', controller.listUpcoming);
  router.get('/public/search', controller.search);

  // Protected event endpoints
  router.use(authenticate);

  router.get('/', controller.listUpcoming);
  router.get('/search', controller.search);
  router.post('/', requireAdmin, validateBody(createEventSchema), controller.create);
  router.put('/:id', requireAdmin, validateBody(updateEventSchema), controller.update);
  router.delete('/:id', requireAdmin, controller.remove);

  return router;
}
