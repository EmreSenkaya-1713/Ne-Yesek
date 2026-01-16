import { Request, Response } from 'express';
import * as favoriteService from '../services/favoriteService';
import { success, error } from '../utils/response';

/**
 * GET /api/favorites
 * Get user's favorite recipes
 */
export async function getUserFavorites(req: Request, res: Response) {
    try {
        if (!req.user) {
            return error(res, 'Authentication required', 401);
        }

        const favorites = await favoriteService.getUserFavorites(req.user.userId);
        return success(res, favorites);
    } catch (err: any) {
        return error(res, err.message);
    }
}

/**
 * POST /api/favorites/:recipeId
 * Add recipe to favorites
 */
export async function addFavorite(req: Request, res: Response) {
    try {
        if (!req.user) {
            return error(res, 'Authentication required', 401);
        }

        const { recipeId } = req.params;

        await favoriteService.addFavorite(req.user.userId, recipeId);
        return success(res, { message: 'Recipe added to favorites' }, 201);
    } catch (err: any) {
        return error(res, err.message);
    }
}

/**
 * DELETE /api/favorites/:recipeId
 * Remove recipe from favorites
 */
export async function removeFavorite(req: Request, res: Response) {
    try {
        if (!req.user) {
            return error(res, 'Authentication required', 401);
        }

        const { recipeId } = req.params;

        await favoriteService.removeFavorite(req.user.userId, recipeId);
        return success(res, { message: 'Recipe removed from favorites' });
    } catch (err: any) {
        return error(res, err.message);
    }
}
