import { Request, Response } from 'express';
import * as recipeService from '../services/recipeService';
import { success, error, notFound } from '../utils/response';

/**
 * GET /api/admin/recipes/pending
 * Get all pending recipes
 */
export async function getPendingRecipes(req: Request, res: Response) {
    try {
        const recipes = await recipeService.getPendingRecipes();
        return success(res, recipes);
    } catch (err: any) {
        return error(res, err.message);
    }
}

/**
 * PATCH /api/admin/recipes/:id/approve
 * Approve a recipe
 */
export async function approveRecipe(req: Request, res: Response) {
    try {
        const { id } = req.params;

        const recipe = await recipeService.approveRecipe(id);

        if (!recipe) {
            return notFound(res, 'Recipe not found');
        }

        return success(res, recipe);
    } catch (err: any) {
        return error(res, err.message);
    }
}

/**
 * PATCH /api/admin/recipes/:id/reject
 * Reject a recipe
 */
export async function rejectRecipe(req: Request, res: Response) {
    try {
        const { id } = req.params;

        const recipe = await recipeService.rejectRecipe(id);

        if (!recipe) {
            return notFound(res, 'Recipe not found');
        }

        return success(res, recipe);
    } catch (err: any) {
        return error(res, err.message);
    }
}
