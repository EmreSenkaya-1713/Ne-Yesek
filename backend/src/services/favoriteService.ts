import { query } from '../config/database';
import { RecipeDTO, mapRecipeToDTO, DbRecipe } from '../models/types';

/**
 * Get user's favorite recipes
 */
export async function getUserFavorites(userId: string): Promise<RecipeDTO[]> {
    const result = await query<DbRecipe & { author_name: string; category_name?: string; category_icon?: string }>(
        `SELECT 
      r.*,
      u.name as author_name,
      c.name as category_name,
      c.icon as category_icon
     FROM favorites f
     JOIN recipes r ON f.recipe_id = r.recipe_id
     JOIN users u ON r.author_id = u.user_id
     LEFT JOIN categories c ON r.category_id = c.category_id
     WHERE f.user_id = $1 AND r.status = 'approved'
     ORDER BY f.created_at DESC`,
        [userId]
    );

    return result.rows.map(recipe => mapRecipeToDTO(recipe, true));
}

/**
 * Add recipe to favorites
 */
export async function addFavorite(userId: string, recipeId: string): Promise<void> {
    await query(
        'INSERT INTO favorites (user_id, recipe_id) VALUES ($1, $2) ON CONFLICT (user_id, recipe_id) DO NOTHING',
        [userId, recipeId]
    );
}

/**
 * Remove recipe from favorites
 */
export async function removeFavorite(userId: string, recipeId: string): Promise<void> {
    await query(
        'DELETE FROM favorites WHERE user_id = $1 AND recipe_id = $2',
        [userId, recipeId]
    );
}

/**
 * Check if recipe is favorited by user
 */
export async function isFavorited(userId: string, recipeId: string): Promise<boolean> {
    const result = await query(
        'SELECT 1 FROM favorites WHERE user_id = $1 AND recipe_id = $2',
        [userId, recipeId]
    );
    return result.rows.length > 0;
}
