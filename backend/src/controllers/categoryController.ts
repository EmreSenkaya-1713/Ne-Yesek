import { Request, Response } from 'express';
import * as categoryService from '../services/categoryService';
import { success, error } from '../utils/response';

/**
 * GET /api/categories
 * Get all categories
 */
export async function getAllCategories(req: Request, res: Response) {
    try {
        const categories = await categoryService.getAllCategories();
        return success(res, categories);
    } catch (err: any) {
        return error(res, err.message);
    }
}

/**
 * GET /api/categories/:id/recipes
 * Get recipes by category
 */
export async function getRecipesByCategory(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const recipes = await categoryService.getRecipesByCategory(id);
        return success(res, recipes);
    } catch (err: any) {
        return error(res, err.message);
    }
}
