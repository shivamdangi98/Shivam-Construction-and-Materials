import express from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { protect } from '../middleware/auth.js';
import { ownerOnly } from '../middleware/permissions.js';

const router = express.Router();

router.get('/', getSettings);
router.put('/', protect, ownerOnly, updateSettings);

export default router;