import { Router } from 'express';
import { handleAdminSummary } from '../controllers/adminController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/summary', requireAuth, requireAdmin, handleAdminSummary);

export default router;
