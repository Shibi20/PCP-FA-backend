import express from 'express';
import { syncPlacementDataset } from '../controllers/syncController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';

const router = express.Router();

router.post('/', authenticate, authorize('admin'), syncPlacementDataset);

export default router;
