import express from 'express';
import { 
  getDashboardSummary, getRevenueReport, 
  verifyTicket, checkInTicket,
  getEventBookings, getPaymentReport,
  getAllUsers, updateUser, deleteUser
} from '../controllers/adminController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

router.get('/dashboard-summary', getDashboardSummary);
router.get('/revenue-report', getRevenueReport);
router.get('/payment-report', getPaymentReport);
router.get('/event-bookings/:eventId', getEventBookings);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.post('/verify-ticket', verifyTicket);
router.post('/check-in', checkInTicket);

export default router;
