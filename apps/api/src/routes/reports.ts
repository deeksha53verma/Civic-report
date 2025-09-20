import { Router } from 'express';
import {
  createReport,
  getMyReports,
  getReportById,
  getAllReports,
  updateReport,
  addFeedback,
  getReportAnalytics
} from '../controllers/reportController';
import { authenticate, authorize } from '../middleware/auth';
import {
  validateReportCreation,
  validateReportUpdate,
  validateFeedback,
  handleValidationErrors
} from '../middleware/validation';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Citizen routes
router.post('/', validateReportCreation, handleValidationErrors, createReport);
router.get('/my-reports', getMyReports);
router.get('/analytics', authorize('admin'), getReportAnalytics);

// Admin routes
router.get('/', authorize('admin', 'department_staff'), getAllReports);
router.put('/:id', authorize('admin', 'department_staff'), validateReportUpdate, handleValidationErrors, updateReport);

// Common routes (accessible by all authenticated users)
router.get('/:id', getReportById);
router.post('/:id/feedback', validateFeedback, handleValidationErrors, addFeedback);

export default router;
