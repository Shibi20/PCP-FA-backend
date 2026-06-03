import express from 'express';
import authorize from '../middleware/authorize.js';

const resourceRoutes = (controller) => {
  const router = express.Router();

  router.get('/', authorize('admin', 'student', 'placement_officer'), controller.list);
  router.get('/:id', authorize('admin', 'student', 'placement_officer'), controller.getById);
  router.post('/', authorize('admin', 'placement_officer'), controller.create);
  router.put('/:id', authorize('admin', 'placement_officer'), controller.update);
  router.patch('/:id', authorize('admin', 'placement_officer'), controller.update);
  router.delete('/:id', authorize('admin', 'placement_officer'), controller.remove);

  return router;
};

export default resourceRoutes;
