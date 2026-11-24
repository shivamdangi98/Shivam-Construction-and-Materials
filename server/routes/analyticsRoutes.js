import express from 'express';
import { getDashboardSummary, getActivityLogs } from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';
import { requirePermission, ownerOnly } from '../middleware/permissions.js';
import { PERMISSIONS } from '../config/constants.js';

const router = express.Router();

router.get('/summary', protect, requirePermission(PERMISSIONS.REPORTS_READ), getDashboardSummary);
router.get('/logs', protect, ownerOnly, getActivityLogs);

export default router;