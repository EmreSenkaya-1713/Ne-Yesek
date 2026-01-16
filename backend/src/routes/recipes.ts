import { Router } from 'express';
import * as recipeController from '../controllers/recipeController';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Public routes
router.get('/', optionalAuthenticate, recipeController.getAllRecipes);
router.get('/search', optionalAuthenticate, recipeController.searchRecipes);
router.get('/:id', optionalAuthenticate, recipeController.getRecipeById);

// Protected routes
router.post('/', authenticate, validate(recipeController.createRecipeSchema), recipeController.createRecipe);
router.patch('/:id', authenticate, validate(recipeController.updateRecipeSchema), recipeController.updateRecipe);
router.delete('/:id', authenticate, recipeController.deleteRecipe);

export default router;
