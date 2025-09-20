import { Router } from 'express';
import {
  register,
  verifyOTP,
  resendOTP,
  refreshToken,
  getProfile
} from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import {
  validateUserRegistration,
  validateOTPVerification,
  handleValidationErrors
} from '../middleware/validation';

const router = Router();

// Public routes
router.post('/register', validateUserRegistration, handleValidationErrors, register);
router.post('/verify', validateOTPVerification, handleValidationErrors, verifyOTP);
router.post('/resend-otp', validateUserRegistration, handleValidationErrors, resendOTP);
router.post('/refresh-token', refreshToken);

// Protected routes
router.get('/profile', authenticate, getProfile);

export default router;
