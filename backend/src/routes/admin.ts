import { Router } from 'express';
import * as adminController from '../controllers/adminController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// All routes require admin access
router.use(authenticate, requireAdmin);

router.get('/recipes/pending', adminController.getPendingRecipes);
router.patch('/recipes/:id/approve', adminController.approveRecipe);
router.patch('/recipes/:id/reject', adminController.rejectRecipe);

export default router;
