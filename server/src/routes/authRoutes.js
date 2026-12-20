import { Router } from 'express';
import {
  handleRegister,
  handleLogin,
  handleGetMe,
  handleUpdateLocation,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', handleRegister);
router.post('/login', handleLogin);
router.get('/me', requireAuth, handleGetMe);
router.put('/location', requireAuth, handleUpdateLocation);

export default router;
