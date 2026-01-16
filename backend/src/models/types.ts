// Database types matching PostgreSQL schema
export interface DbUser {
    user_id: string;
    name: string;
    email: string;
    password: string;
    role: 'admin' | 'user';
    created_at: string;
    updated_at: string;
}

export interface DbRecipe {
    recipe_id: string;
    title: string;
    description: string | null;
    author_id: string;
    category_id: string | null;
    ingredients: Array<{ name: string; amount: string }>;
    steps: Array<{ order: number; description: string }>;
    image: string | null;
    status: 'pending' | 'approved' | 'rejected';
    prep_time: number | null;
    likes: number;
    created_at: string;
    updated_at: string;
}

export interface DbCategory {
    category_id: string;
    name: string;
    description: string | null;
    icon: string | null;
    created_at: string;
}

export interface DbFavorite {
    favorite_id: string;
    user_id: string;
    recipe_id: string;
    created_at: string;
}

// DTOs for API responses (without sensitive data)
export interface UserDTO {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'user';
    createdAt: string;
    updatedAt: string;
}

export interface RecipeDTO {
    id: string;
    title: string;
    description: string | null;
    authorId: string;
    authorName: string;
    categoryId: string | null;
    categoryName: string | null;
    categoryIcon: string | null;
    ingredients: Array<{ name: string; amount: string }>;
    steps: Array<{ order: number; description: string }>;
    image: string | null;
    status: 'pending' | 'approved' | 'rejected';
    prepTime: number | null;
    likes: number;
    createdAt: string;
    updatedAt: string;
    isFavorited?: boolean;
}

// Mapper functions
export function mapUserToDTO(dbUser: DbUser): UserDTO {
    return {
        id: dbUser.user_id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        createdAt: dbUser.created_at,
        updatedAt: dbUser.updated_at,
    };
}

export function mapRecipeToDTO(
    dbRecipe: DbRecipe & { author_name: string; category_name?: string; category_icon?: string },
    isFavorited?: boolean
): RecipeDTO {
    return {
        id: dbRecipe.recipe_id,
        title: dbRecipe.title,
        description: dbRecipe.description,
        authorId: dbRecipe.author_id,
        authorName: dbRecipe.author_name,
        categoryId: dbRecipe.category_id,
        categoryName: dbRecipe.category_name || null,
        categoryIcon: dbRecipe.category_icon || null,
        ingredients: dbRecipe.ingredients,
        steps: dbRecipe.steps,
        image: dbRecipe.image,
        status: dbRecipe.status,
        prepTime: dbRecipe.prep_time,
        likes: dbRecipe.likes,
        createdAt: dbRecipe.created_at,
        updatedAt: dbRecipe.updated_at,
        isFavorited,
    };
}
