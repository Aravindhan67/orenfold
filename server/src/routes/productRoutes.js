import { Router } from 'express';
import {
  handleListProducts,
  handleGetProduct,
  handleCreateProduct,
  handleUpdateProduct,
  handleDeleteProduct,
} from '../controllers/productController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', handleListProducts);
router.get('/:slugOrId', handleGetProduct);

// Admin catalog management
router.post('/', requireAuth, requireAdmin, handleCreateProduct);
router.put('/:id', requireAuth, requireAdmin, handleUpdateProduct);
router.delete('/:id', requireAuth, requireAdmin, handleDeleteProduct);

export default router;
