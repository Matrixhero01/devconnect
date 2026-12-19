import { Router } from 'express';
import {
  getConnectionsOverview,
  getMutualConnections,
  removeConnection,
  respondToConnectionRequest,
  sendConnectionRequest,
} from '../controllers/connection.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.use(requireAuth);
router.get('/', asyncHandler(getConnectionsOverview));
router.get('/mutual/:userId', asyncHandler(getMutualConnections));
router.post('/request/:recipientId', asyncHandler(sendConnectionRequest));
router.patch('/:id/respond', asyncHandler(respondToConnectionRequest));
router.delete('/:id', asyncHandler(removeConnection));

export default router;
