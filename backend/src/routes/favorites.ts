import { Router } from 'express';
import * as favoriteController from '../controllers/favoriteController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.get('/', authenticate, favoriteController.getUserFavorites);
router.post('/:recipeId', authenticate, favoriteController.addFavorite);
router.delete('/:recipeId', authenticate, favoriteController.removeFavorite);

export default router;
