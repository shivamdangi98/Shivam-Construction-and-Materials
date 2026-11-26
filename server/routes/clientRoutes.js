import express from 'express';
import { getClients, verifyClient, deleteClient } from '../controllers/clientController.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/permissions.js';
import { ROLES } from '../config/constants.js';

const router = express.Router();

// Only Admin / Owner can manage clients
router.use(protect, requireRole(ROLES.OWNER, ROLES.ADMIN));

router.get('/', getClients);
router.patch('/:id/verify', verifyClient);
router.delete('/:id', deleteClient);

export default router;