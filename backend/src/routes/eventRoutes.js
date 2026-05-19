import express from 'express';
import { 
  createEvent, getEvents, getEventById, 
  updateEvent, deleteEvent, updateEventStatus,
  getCategories
} from '../controllers/eventController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import upload from '../middlewares/uploadMiddleware.js';
import { validateEvent } from '../middlewares/validationMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getEvents);
router.get('/categories', getCategories);
router.get('/:id', getEventById);

// Protected routes (Admin/Organizer)
router.post('/', protect, authorize('ADMIN', 'SUPER_ADMIN', 'USER'), upload.single('banner'), validateEvent, createEvent);
router.put('/:id', protect, upload.single('banner'), updateEvent);
router.delete('/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deleteEvent);
router.patch('/:id/status', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateEventStatus);

export default router;
