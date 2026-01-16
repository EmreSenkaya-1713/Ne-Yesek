// =====================================================
// Database Type Definitions
// =====================================================
// TypeScript types matching PostgreSQL database schema
// Use these types for API responses and database queries
// =====================================================

/**
 * Database timestamp type
 */
export type Timestamp = string; // ISO 8601 format

/**
 * User role enumeration
 */
export type UserRole = 'admin' | 'user';

/**
 * Recipe status enumeration
 */
export type RecipeStatus = 'pending' | 'approved' | 'rejected';

/**
 * User entity from database
 */
export interface DbUser {
  user_id: string;
  name: string;
  email: string;
  password: string; // Hashed - never send to client!
  role: UserRole;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/**
 * User entity for API responses (without sensitive data)
 */
export interface UserDTO {
  id: string; // Mapped from user_id
  name: string;
  email: string;
  role: UserRole;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Ingredient structure
 */
export interface Ingredient {
  name: string;
  amount: string;
}

/**
 * Recipe step structure
 */
export interface RecipeStep {
  order: number;
  description: string;
}

/**
 * Recipe entity from database
 */
export interface DbRecipe {
  recipe_id: string;
  title: string;
  description: string | null;
  author_id: string;
  category_id: string | null;
  ingredients: Ingredient[]; // JSONB in database
  steps: RecipeStep[]; // JSONB in database
  image: string | null;
  status: RecipeStatus;
  prep_time: number | null;
  likes: number;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/**
 * Recipe entity for API responses (joined with user and category)
 */
export interface RecipeDTO {
  id: string; // Mapped from recipe_id
  title: string;
  description: string | null;
  authorId: string;
  authorName: string; // Joined from users table
  categoryId: string | null;
  categoryName: string | null; // Joined from categories table
  categoryIcon: string | null; // Joined from categories table
  ingredients: Ingredient[];
  steps: RecipeStep[];
  image: string | null;
  status: RecipeStatus;
  prepTime: number | null;
  likes: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  isFavorited?: boolean; // Optional, only when user is authenticated
}

/**
 * Category entity from database
 */
export interface DbCategory {
  category_id: string;
  name: string;
  description: string | null;
  icon: string | null;
  created_at: Timestamp;
}

/**
 * Category entity for API responses
 */
export interface CategoryDTO {
  id: string; // Mapped from category_id
  name: string;
  description: string | null;
  icon: string | null;
}

/**
 * Favorite entity from database
 */
export interface DbFavorite {
  favorite_id: string;
  user_id: string;
  recipe_id: string;
  created_at: Timestamp;
}

/**
 * Favorite entity for API responses (joined with recipe)
 */
export interface FavoriteDTO {
  id: string; // Mapped from favorite_id
  recipeId: string;
  recipe: RecipeDTO; // Full recipe object
  favoritedAt: Timestamp;
}

// =====================================================
// Mapper Functions: Database → DTO
// =====================================================

/**
 * Convert database user to DTO (removes sensitive data)
 */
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

/**
 * Convert database recipe to DTO
 * Note: Requires joined data for authorName and categoryName
 */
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
    categoryName: dbRecipe.category_name ?? null,
    categoryIcon: dbRecipe.category_icon ?? null,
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

/**
 * Convert database category to DTO
 */
export function mapCategoryToDTO(dbCategory: DbCategory): CategoryDTO {
  return {
    id: dbCategory.category_id,
    name: dbCategory.name,
    description: dbCategory.description,
    icon: dbCategory.icon,
  };
}

// =====================================================
// Request/Input Types
// =====================================================

/**
 * User signup request
 */
export interface SignupRequest {
  name: string;
  email: string;
  password: string; // Plain text - will be hashed server-side
}

/**
 * User login request
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Create recipe request
 */
export interface CreateRecipeRequest {
  title: string;
  description?: string;
  categoryId?: string;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  image?: string;
  prepTime?: number;
}

/**
 * Update recipe request
 */
export interface UpdateRecipeRequest {
  title?: string;
  description?: string;
  categoryId?: string;
  ingredients?: Ingredient[];
  steps?: RecipeStep[];
  image?: string;
  prepTime?: number;
}

/**
 * Search recipes request
 */
export interface SearchRecipesRequest {
  query?: string;
  categoryId?: string;
  status?: RecipeStatus;
  maxPrepTime?: number;
}

// =====================================================
// Response Types
// =====================================================

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * User statistics
 */
export interface UserStatistics {
  totalRecipes: number;
  approvedRecipes: number;
  pendingRecipes: number;
  totalFavorites: number;
  totalLikesReceived: number;
}

/**
 * Authentication response
 */
export interface AuthResponse {
  user: UserDTO;
  token: string; // JWT or session token
}

// =====================================================
// Validation Helpers
// =====================================================

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  return emailRegex.test(email);
}

/**
 * Validate recipe step order
 */
export function validateStepOrder(steps: RecipeStep[]): boolean {
  const orders = steps.map(s => s.order).sort((a, b) => a - b);
  return orders.every((order, index) => order === index + 1);
}

/**
 * Validate prep time
 */
export function isValidPrepTime(prepTime: number): boolean {
  return prepTime > 0 && prepTime <= 1440; // Max 24 hours
}
