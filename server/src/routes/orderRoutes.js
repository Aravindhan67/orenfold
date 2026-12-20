import { Router } from 'express';
import {
  handleCreateOrder,
  handleMyOrders,
  handleAdminOrders,
  handleCancelMyOrder,
  handleUpdateOrderStatus,
} from '../controllers/orderController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Signed-in customers must be authenticated to place an order
router.post('/', requireAuth, handleCreateOrder);

// Signed-in customer order history & cancellation (before shipped)
router.get('/mine', requireAuth, handleMyOrders);
router.patch('/:id/cancel', requireAuth, handleCancelMyOrder);

// Admin order management
router.get('/', requireAuth, requireAdmin, handleAdminOrders);
router.patch('/:id/status', requireAuth, requireAdmin, handleUpdateOrderStatus);

export default router;
