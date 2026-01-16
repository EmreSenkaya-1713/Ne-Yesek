const API_BASE_URL = 'http://localhost:5000/api';

// Simple in-memory token storage
let authToken: string | null = null;

/**
 * Set authentication token
 */
export function setAuthToken(token: string) {
    authToken = token;
    if (typeof window !== 'undefined') {
        localStorage.setItem('authToken', token);
    }
}

/**
 * Get authentication token
 */
export function getAuthToken(): string | null {
    if (authToken) return authToken;

    if (typeof window !== 'undefined') {
        authToken = localStorage.getItem('authToken');
    }

    return authToken;
}

/**
 * Clear authentication token
 */
export function clearAuthToken() {
    authToken = null;
    if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken');
    }
}

/**
 * Generic API call function
 */
async function apiCall<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options?.headers,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error?.message || 'API request failed');
    }

    return data.data;
}

// ==================== AUTH API ====================

export interface SignupData {
    name: string;
    email: string;
    password: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface AuthResponse {
    user: {
        id: string;
        name: string;
        email: string;
        role: 'admin' | 'user';
    };
    token: string;
}

export async function signup(data: SignupData): Promise<AuthResponse> {
    const response = await apiCall<AuthResponse>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(data),
    });

    setAuthToken(response.token);
    return response;
}

export async function login(data: LoginData): Promise<AuthResponse> {
    const response = await apiCall<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
    });

    setAuthToken(response.token);
    return response;
}

export async function logout() {
    clearAuthToken();
}

export async function getCurrentUser() {
    return apiCall<AuthResponse['user']>('/auth/me');
}

// ==================== RECIPES API ====================

export async function getRecipes() {
    return apiCall<any[]>('/recipes');
}

export async function getRecipeById(id: string) {
    return apiCall<any>(`/recipes/${id}`);
}

export async function createRecipe(recipeData: any) {
    return apiCall<any>('/recipes', {
        method: 'POST',
        body: JSON.stringify(recipeData),
    });
}

export async function updateRecipe(id: string, recipeData: any) {
    return apiCall<any>(`/recipes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(recipeData),
    });
}

export async function deleteRecipe(id: string) {
    return apiCall<any>(`/recipes/${id}`, {
        method: 'DELETE',
    });
}

export async function searchRecipes(query: string) {
    return apiCall<any[]>(`/recipes/search?q=${encodeURIComponent(query)}`);
}

// ==================== CATEGORIES API ====================

export async function getCategories() {
    return apiCall<any[]>('/categories');
}

export async function getRecipesByCategory(categoryId: string) {
    return apiCall<any[]>(`/categories/${categoryId}/recipes`);
}

// ==================== FAVORITES API ====================

export async function getFavorites() {
    return apiCall<any[]>('/favorites');
}

export async function addFavorite(recipeId: string) {
    return apiCall<any>(`/favorites/${recipeId}`, {
        method: 'POST',
    });
}

export async function removeFavorite(recipeId: string) {
    return apiCall<any>(`/favorites/${recipeId}`, {
        method: 'DELETE',
    });
}

// ==================== ADMIN API ====================

export async function getPendingRecipes() {
    return apiCall<any[]>('/admin/recipes/pending');
}

export async function approveRecipe(id: string) {
    return apiCall<any>(`/admin/recipes/${id}/approve`, {
        method: 'PATCH',
    });
}

export async function rejectRecipe(id: string) {
    return apiCall<any>(`/admin/recipes/${id}/reject`, {
        method: 'PATCH',
    });
}
