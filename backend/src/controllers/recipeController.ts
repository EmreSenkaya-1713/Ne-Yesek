import { Request, Response } from 'express';
import { z } from 'zod';
import * as recipeService from '../services/recipeService';
import { success, error, notFound } from '../utils/response';

// Validation schemas
const ingredientSchema = z.object({
    name: z.string().min(1, 'Ingredient name is required'),
    amount: z.string().min(1, 'Ingredient amount is required'),
});

const stepSchema = z.object({
    order: z.number().min(1, 'Step order must be at least 1'),
    description: z.string().min(1, 'Step description is required'),
});

export const createRecipeSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    description: z.string().optional(),
    categoryId: z.string().uuid().optional(),
    ingredients: z.array(ingredientSchema).min(1, 'At least one ingredient is required'),
    steps: z.array(stepSchema).min(1, 'At least one step is required'),
    image: z.string().url().optional(),
    prepTime: z.number().min(1).optional(),
});

export const updateRecipeSchema = z.object({
    title: z.string().min(3).optional(),
    description: z.string().optional(),
    categoryId: z.string().uuid().optional(),
    ingredients: z.array(ingredientSchema).optional(),
    steps: z.array(stepSchema).optional(),
    image: z.string().url().optional(),
    prepTime: z.number().min(1).optional(),
});

/**
 * GET /api/recipes
 * Get all approved recipes
 */
export async function getAllRecipes(req: Request, res: Response) {
    try {
        const userId = req.user?.userId;
        const recipes = await recipeService.getAllRecipes(userId);
        return success(res, recipes);
    } catch (err: any) {
        return error(res, err.message);
    }
}

/**
 * GET /api/recipes/:id
 * Get single recipe
 */
export async function getRecipeById(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        const recipe = await recipeService.getRecipeById(id, userId);

        if (!recipe) {
            return notFound(res, 'Recipe not found');
        }

        return success(res, recipe);
    } catch (err: any) {
        return error(res, err.message);
    }
}

/**
 * POST /api/recipes
 * Create new recipe (requires authentication)
 */
export async function createRecipe(req: Request, res: Response) {
    try {
        if (!req.user) {
            return error(res, 'Authentication required', 401);
        }

        const recipe = await recipeService.createRecipe({
            ...req.body,
            authorId: req.user.userId,
        });

        return success(res, recipe, 201);
    } catch (err: any) {
        return error(res, err.message, 400);
    }
}

/**
 * PATCH /api/recipes/:id
 * Update recipe (author or admin only)
 */
export async function updateRecipe(req: Request, res: Response) {
    try {
        if (!req.user) {
            return error(res, 'Authentication required', 401);
        }

        const { id } = req.params;

        // Check if user owns this recipe or is admin
        const existing = await recipeService.getRecipeById(id);
        if (!existing) {
            return notFound(res, 'Recipe not found');
        }

        if (existing.authorId !== req.user.userId && req.user.role !== 'admin') {
            return error(res, 'You do not have permission to update this recipe', 403);
        }

        const recipe = await recipeService.updateRecipe(id, req.body);

        if (!recipe) {
            return notFound(res, 'Recipe not found');
        }

        return success(res, recipe);
    } catch (err: any) {
        return error(res, err.message);
    }
}

/**
 * DELETE /api/recipes/:id
 * Delete recipe (author or admin only)
 */
export async function deleteRecipe(req: Request, res: Response) {
    try {
        if (!req.user) {
            return error(res, 'Authentication required', 401);
        }

        const { id } = req.params;

        // Check if user owns this recipe or is admin
        const existing = await recipeService.getRecipeById(id);
        if (!existing) {
            return notFound(res, 'Recipe not found');
        }

        if (existing.authorId !== req.user.userId && req.user.role !== 'admin') {
            return error(res, 'You do not have permission to delete this recipe', 403);
        }

        await recipeService.deleteRecipe(id);
        return success(res, { message: 'Recipe deleted successfully' });
    } catch (err: any) {
        return error(res, err.message);
    }
}

/**
 * GET /api/recipes/search
 * Search recipes
 */
export async function searchRecipes(req: Request, res: Response) {
    try {
        const { q } = req.query;

        if (!q || typeof q !== 'string') {
            return error(res, 'Search query is required', 400);
        }

        const userId = req.user?.userId;
        const recipes = await recipeService.searchRecipes(q, userId);

        return success(res, recipes);
    } catch (err: any) {
        return error(res, err.message);
    }
}
