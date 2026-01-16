import { Router } from 'express';
import * as authController from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Public routes
router.post('/signup', validate(authController.signupSchema), authController.signup);
router.post('/login', validate(authController.loginSchema), authController.login);

// Protected routes
router.get('/me', authenticate, authController.getMe);

export default router;
