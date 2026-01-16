import { query } from '../config/database';
import { DbCategory } from '../models/types';

export interface CategoryDTO {
    id: string;
    name: string;
    description: string | null;
    icon: string | null;
}

/**
 * Get all categories
 */
export async function getAllCategories(): Promise<CategoryDTO[]> {
    const result = await query<DbCategory>(
        'SELECT * FROM categories ORDER BY name ASC'
    );

    return result.rows.map(cat => ({
        id: cat.category_id,
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
    }));
}

/**
 * Get recipes by category
 */
export async function getRecipesByCategory(categoryId: string) {
    const result = await query(
        `SELECT 
      r.*,
      u.name as author_name,
      c.name as category_name,
      c.icon as category_icon
     FROM recipes r
     JOIN users u ON r.author_id = u.user_id
     LEFT JOIN categories c ON r.category_id = c.category_id
     WHERE r.category_id = $1 AND r.status = 'approved'
     ORDER BY r.created_at DESC`,
        [categoryId]
    );

    return result.rows;
}
