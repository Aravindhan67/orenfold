import { Router } from 'express';
import { handleSubscribe } from '../controllers/newsletterController.js';

const router = Router();

router.post('/', handleSubscribe);

export default router;
