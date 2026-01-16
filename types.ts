export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  favorites: string[]; // Array of Recipe IDs
  createdAt?: string; // ISO timestamp
  updatedAt?: string; // ISO timestamp
}

export interface Ingredient {
  name: string;
  amount: string;
}

export interface Step {
  order: number;
  description: string;
}

export type RecipeStatus = 'pending' | 'approved' | 'rejected';

export interface Recipe {
  id: string;
  title: string;
  description: string;
  authorId: string;
  authorName: string;
  image: string;
  categoryId: string;
  ingredients: Ingredient[];
  steps: Step[];
  status: RecipeStatus;
  prepTime: number; // minutes
  likes: number;
  createdAt?: string; // ISO timestamp
  updatedAt?: string; // ISO timestamp
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  icon: string;
}

export type ViewState =
  | { name: 'landing' }
  | { name: 'auth', mode: 'signin' | 'signup' }
  | { name: 'recipe-detail', recipeId: string }
  | { name: 'dashboard' }
  | { name: 'create-recipe' }
  | { name: 'admin' };
