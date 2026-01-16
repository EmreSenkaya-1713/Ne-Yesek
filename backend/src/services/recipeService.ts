import { query } from '../config/database';
import { DbRecipe, RecipeDTO, mapRecipeToDTO } from '../models/types';

export interface CreateRecipeData {
    title: string;
    description?: string;
    authorId: string;
    categoryId?: string;
    ingredients: Array<{ name: string; amount: string }>;
    steps: Array<{ order: number; description: string }>;
    image?: string;
    prepTime?: number;
}

export interface UpdateRecipeData {
    title?: string;
    description?: string;
    categoryId?: string;
    ingredients?: Array<{ name: string; amount: string }>;
    steps?: Array<{ order: number; description: string }>;
    image?: string;
    prepTime?: number;
}

/**
 * Get all approved recipes
 */
export async function getAllRecipes(userId?: string): Promise<RecipeDTO[]> {
    const result = await query<DbRecipe & { author_name: string; category_name?: string; category_icon?: string }>(
        `SELECT 
      r.*,
      u.name as author_name,
      c.name as category_name,
      c.icon as category_icon
     FROM recipes r
     JOIN users u ON r.author_id = u.user_id
     LEFT JOIN categories c ON r.category_id = c.category_id
     WHERE r.status = 'approved'
     ORDER BY r.created_at DESC`
    );

    // If user is logged in, check favorite status
    if (userId) {
        const favorites = await query<{ recipe_id: string }>(
            'SELECT recipe_id FROM favorites WHERE user_id = $1',
            [userId]
        );
        const favoriteIds = new Set(favorites.rows.map(f => f.recipe_id));

        return result.rows.map(recipe => mapRecipeToDTO(recipe, favoriteIds.has(recipe.recipe_id)));
    }

    return result.rows.map(recipe => mapRecipeToDTO(recipe));
}

/**
 * Get recipe by ID
 */
export async function getRecipeById(recipeId: string, userId?: string): Promise<RecipeDTO | null> {
    const result = await query<DbRecipe & { author_name: string; category_name?: string; category_icon?: string }>(
        `SELECT 
      r.*,
      u.name as author_name,
      c.name as category_name,
      c.icon as category_icon
     FROM recipes r
     JOIN users u ON r.author_id = u.user_id
     LEFT JOIN categories c ON r.category_id = c.category_id
     WHERE r.recipe_id = $1`,
        [recipeId]
    );

    if (result.rows.length === 0) {
        return null;
    }

    const recipe = result.rows[0];

    // Check if favorited by user
    let isFavorited = false;
    if (userId) {
        const favoriteResult = await query(
            'SELECT 1 FROM favorites WHERE user_id = $1 AND recipe_id = $2',
            [userId, recipeId]
        );
        isFavorited = favoriteResult.rows.length > 0;
    }

    return mapRecipeToDTO(recipe, isFavorited);
}

/**
 * Create a new recipe
 */
export async function createRecipe(data: CreateRecipeData): Promise<RecipeDTO> {
    const { title, description, authorId, categoryId, ingredients, steps, image, prepTime } = data;

    const result = await query<DbRecipe>(
        `INSERT INTO recipes (title, description, author_id, category_id, ingredients, steps, image, prep_time)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
        [title, description || null, authorId, categoryId || null, JSON.stringify(ingredients), JSON.stringify(steps), image || null, prepTime || null]
    );

    const recipe = result.rows[0];

    // Get author name
    const authorResult = await query<{ name: string }>('SELECT name FROM users WHERE user_id = $1', [authorId]);
    const authorName = authorResult.rows[0].name;

    return mapRecipeToDTO({ ...recipe, author_name: authorName });
}

/**
 * Update a recipe
 */
export async function updateRecipe(recipeId: string, data: UpdateRecipeData): Promise<RecipeDTO | null> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.title !== undefined) {
        updates.push(`title = $${paramCount}`);
        values.push(data.title);
        paramCount++;
    }

    if (data.description !== undefined) {
        updates.push(`description = $${paramCount}`);
        values.push(data.description);
        paramCount++;
    }

    if (data.categoryId !== undefined) {
        updates.push(`category_id = $${paramCount}`);
        values.push(data.categoryId);
        paramCount++;
    }

    if (data.ingredients !== undefined) {
        updates.push(`ingredients = $${paramCount}`);
        values.push(JSON.stringify(data.ingredients));
        paramCount++;
    }

    if (data.steps !== undefined) {
        updates.push(`steps = $${paramCount}`);
        values.push(JSON.stringify(data.steps));
        paramCount++;
    }

    if (data.image !== undefined) {
        updates.push(`image = $${paramCount}`);
        values.push(data.image);
        paramCount++;
    }

    if (data.prepTime !== undefined) {
        updates.push(`prep_time = $${paramCount}`);
        values.push(data.prepTime);
        paramCount++;
    }

    if (updates.length === 0) {
        return getRecipeById(recipeId);
    }

    values.push(recipeId);

    const result = await query<DbRecipe>(
        `UPDATE recipes
     SET ${updates.join(', ')}
     WHERE recipe_id = $${paramCount}
     RETURNING *`,
        values
    );

    if (result.rows.length === 0) {
        return null;
    }

    return getRecipeById(recipeId);
}

/**
 * Delete a recipe
 */
export async function deleteRecipe(recipeId: string): Promise<boolean> {
    const result = await query('DELETE FROM recipes WHERE recipe_id = $1', [recipeId]);
    return (result.rowCount ?? 0) > 0;
}

/**
 * Search recipes
 */
export async function searchRecipes(searchTerm: string, userId?: string): Promise<RecipeDTO[]> {
    const result = await query<DbRecipe & { author_name: string; category_name?: string; category_icon?: string }>(
        `SELECT 
      r.*,
      u.name as author_name,
      c.name as category_name,
      c.icon as category_icon
     FROM recipes r
     JOIN users u ON r.author_id = u.user_id
     LEFT JOIN categories c ON r.category_id = c.category_id
     WHERE r.status = 'approved'
       AND (
         r.title ILIKE $1
         OR r.description ILIKE $1
         OR r.ingredients::text ILIKE $1
       )
     ORDER BY r.created_at DESC`,
        [`%${searchTerm}%`]
    );

    if (userId) {
        const favorites = await query<{ recipe_id: string }>(
            'SELECT recipe_id FROM favorites WHERE user_id = $1',
            [userId]
        );
        const favoriteIds = new Set(favorites.rows.map(f => f.recipe_id));

        return result.rows.map(recipe => mapRecipeToDTO(recipe, favoriteIds.has(recipe.recipe_id)));
    }

    return result.rows.map(recipe => mapRecipeToDTO(recipe));
}

/**
 * Get pending recipes (admin)
 */
export async function getPendingRecipes(): Promise<RecipeDTO[]> {
    const result = await query<DbRecipe & { author_name: string; category_name?: string; category_icon?: string }>(
        `SELECT 
      r.*,
      u.name as author_name,
      c.name as category_name,
      c.icon as category_icon
     FROM recipes r
     JOIN users u ON r.author_id = u.user_id
     LEFT JOIN categories c ON r.category_id = c.category_id
     WHERE r.status = 'pending'
     ORDER BY r.created_at ASC`
    );

    return result.rows.map(recipe => mapRecipeToDTO(recipe));
}

/**
 * Approve a recipe (admin)
 */
export async function approveRecipe(recipeId: string): Promise<RecipeDTO | null> {
    await query('UPDATE recipes SET status = $1 WHERE recipe_id = $2', ['approved', recipeId]);
    return getRecipeById(recipeId);
}

/**
 * Reject a recipe (admin)
 */
export async function rejectRecipe(recipeId: string): Promise<RecipeDTO | null> {
    await query('UPDATE recipes SET status = $1 WHERE recipe_id = $2', ['rejected', recipeId]);
    return getRecipeById(recipeId);
}
