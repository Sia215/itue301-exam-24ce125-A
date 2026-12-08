import { Router } from 'express';
import { requireAuth, requireAgent } from '../middleware/auth.js';
import {
  bookParcel,
  getMyParcels,
  getAllParcels,
  getParcelById,
  cancelParcel,
  updateStatus,
} from '../controllers/parcelController.js';

const router = Router();

// Order matters: /my must come before /:id
router.get('/my',            requireAuth,              getMyParcels);
router.get('/',              requireAuth, requireAgent, getAllParcels);
router.get('/:id',           requireAuth,              getParcelById);
router.post('/',             requireAuth,              bookParcel);
router.patch('/:id/cancel',  requireAuth,              cancelParcel);
router.patch('/:id/status',  requireAuth, requireAgent, updateStatus);

export default router;
