import express from 'express';
import { 
  createOrder, verifyPayment, handleWebhook, getMyPayments 
} from '../controllers/paymentController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public webhook
router.post('/webhook', handleWebhook);

// Protected routes
router.use(protect);
router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/my', getMyPayments);

export default router;
