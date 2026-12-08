import { Router } from 'express';
import { getHubs } from '../controllers/hubController.js';

const router = Router();

// GET /api/v1/hubs
// GET /api/v1/hubs?operational=true
router.get('/', getHubs);

export default router;
