import { Router } from 'express';
import * as categoryController from '../controllers/categoryController';

const router = Router();

// Public routes
router.get('/', categoryController.getAllCategories);
router.get('/:id/recipes', categoryController.getRecipesByCategory);

export default router;
