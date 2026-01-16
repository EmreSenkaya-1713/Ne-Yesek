import { Recipe, Category, User } from './types';

// Mock users
const mockUsers: User[] = [
    {
        id: 'user-1',
        name: 'Admin User',
        email: 'admin@stich.com',
        role: 'admin',
        favorites: ['recipe-1', 'recipe-2'],
    },
    {
        id: 'user-2',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
        favorites: ['recipe-1', 'recipe-4'],
    },
];

// Mock categories
export const mockCategories: Category[] = [
    { id: 'cat-1', name: 'Desserts', description: 'Sweet treats', icon: 'cake' },
    { id: 'cat-2', name: 'Main Course', description: 'Main dishes', icon: 'utensils' },
    { id: 'cat-3', name: 'Breakfast', description: 'Morning meals', icon: 'sunrise' },
    { id: 'cat-4', name: 'Drinks', description: 'Beverages', icon: 'coffee' },
    { id: 'cat-5', name: 'Snacks', description: 'Quick bites', icon: 'cookie' },
];

// Mock recipes
export const mockRecipes: Recipe[] = [
    {
        id: 'recipe-1',
        title: 'Classic Chocolate Cake',
        description: 'A rich and moist chocolate cake perfect for any celebration',
        authorId: 'user-1',
        authorName: 'Admin User',
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400',
        categoryId: 'cat-1',
        ingredients: [
            { name: 'All-purpose flour', amount: '2 cups' },
            { name: 'Sugar', amount: '2 cups' },
            { name: 'Cocoa powder', amount: '3/4 cup' },
            { name: 'Baking soda', amount: '2 tsp' },
            { name: 'Eggs', amount: '2 large' },
            { name: 'Milk', amount: '1 cup' },
            { name: 'Vegetable oil', amount: '1/2 cup' },
            { name: 'Vanilla extract', amount: '2 tsp' },
        ],
        steps: [
            { order: 1, description: 'Preheat oven to 350°F (175°C)' },
            { order: 2, description: 'Mix dry ingredients in a large bowl' },
            { order: 3, description: 'Add wet ingredients and beat for 2 minutes' },
            { order: 4, description: 'Pour into prepared pans' },
            { order: 5, description: 'Bake for 30-35 minutes' },
        ],
        status: 'approved',
        prepTime: 45,
        likes: 15,
    },
    {
        id: 'recipe-2',
        title: 'Turkish Coffee',
        description: 'Authentic Turkish coffee with perfect foam',
        authorId: 'user-2',
        authorName: 'John Doe',
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400',
        categoryId: 'cat-4',
        ingredients: [
            { name: 'Turkish coffee', amount: '2 tsp' },
            { name: 'Cold water', amount: '1 cup' },
            { name: 'Sugar (optional)', amount: '1-2 tsp' },
        ],
        steps: [
            { order: 1, description: 'Add cold water to cezve' },
            { order: 2, description: 'Add coffee and sugar, stir well' },
            { order: 3, description: 'Heat on low until foam forms' },
            { order: 4, description: 'Pour half into cup' },
            { order: 5, description: 'Heat remaining and pour' },
        ],
        status: 'approved',
        prepTime: 10,
        likes: 23,
    },
    {
        id: 'recipe-3',
        title: 'Fluffy Pancakes',
        description: 'Light and fluffy pancakes perfect for breakfast',
        authorId: 'user-1',
        authorName: 'Admin User',
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
        categoryId: 'cat-3',
        ingredients: [
            { name: 'All-purpose flour', amount: '1.5 cups' },
            { name: 'Baking powder', amount: '2 tsp' },
            { name: 'Sugar', amount: '2 tbsp' },
            { name: 'Milk', amount: '1.25 cups' },
            { name: 'Egg', amount: '1 large' },
            { name: 'Butter (melted)', amount: '3 tbsp' },
        ],
        steps: [
            { order: 1, description: 'Mix dry ingredients' },
            { order: 2, description: 'Whisk wet ingredients separately' },
            { order: 3, description: 'Combine wet and dry ingredients' },
            { order: 4, description: 'Cook on griddle until golden' },
        ],
        status: 'approved',
        prepTime: 20,
        likes: 31,
    },
    {
        id: 'recipe-4',
        title: 'Caesar Salad',
        description: 'Crispy romaine with homemade Caesar dressing',
        authorId: 'user-2',
        authorName: 'John Doe',
        image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
        categoryId: 'cat-2',
        ingredients: [
            { name: 'Romaine lettuce', amount: '1 large head' },
            { name: 'Parmesan cheese', amount: '1/2 cup grated' },
            { name: 'Croutons', amount: '1 cup' },
            { name: 'Caesar dressing', amount: '1/2 cup' },
        ],
        steps: [
            { order: 1, description: 'Wash and chop romaine' },
            { order: 2, description: 'Add dressing and toss' },
            { order: 3, description: 'Top with Parmesan and croutons' },
        ],
        status: 'pending',
        prepTime: 15,
        likes: 0,
    },
];

// Mock current user
let currentUser: User | null = null;
let userFavorites: string[] = [];

// Mock API implementation
export const mockApi = {
    // Auth
    async login(email: string, password: string) {
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate delay
        const user = mockUsers.find(u => u.email === email);
        if (!user) throw new Error('Invalid credentials');
        currentUser = user;
        userFavorites = [...user.favorites];
        return {
            user,
            token: 'mock-jwt-token-' + user.id,
        };
    },

    async signup(name: string, email: string, password: string) {
        await new Promise(resolve => setTimeout(resolve, 500));
        const newUser: User = {
            id: 'user-' + Date.now(),
            name,
            email,
            role: 'user',
            favorites: [],
        };
        mockUsers.push(newUser);
        currentUser = newUser;
        userFavorites = [];
        return {
            user: newUser,
            token: 'mock-jwt-token-' + newUser.id,
        };
    },

    async logout() {
        currentUser = null;
        userFavorites = [];
    },

    async getCurrentUser() {
        if (!currentUser) throw new Error('Not authenticated');
        return currentUser;
    },

    // Recipes
    async getRecipes(): Promise<Recipe[]> {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockRecipes.filter(r => r.status === 'approved');
    },

    async getRecipeById(id: string): Promise<Recipe | null> {
        await new Promise(resolve => setTimeout(resolve, 200));
        return mockRecipes.find(r => r.id === id) || null;
    },

    async createRecipe(recipeData: Partial<Recipe>): Promise<Recipe> {
        await new Promise(resolve => setTimeout(resolve, 500));
        const newRecipe: Recipe = {
            id: 'recipe-' + Date.now(),
            title: recipeData.title || '',
            description: recipeData.description || '',
            authorId: currentUser?.id || 'unknown',
            authorName: currentUser?.name || 'Unknown',
            image: recipeData.image || '',
            categoryId: recipeData.categoryId || '',
            ingredients: recipeData.ingredients || [],
            steps: recipeData.steps || [],
            status: 'pending',
            prepTime: recipeData.prepTime || 0,
            likes: 0,
        };
        mockRecipes.push(newRecipe);
        return newRecipe;
    },

    async searchRecipes(query: string): Promise<Recipe[]> {
        await new Promise(resolve => setTimeout(resolve, 300));
        const lowerQuery = query.toLowerCase();
        return mockRecipes.filter(r =>
            r.status === 'approved' &&
            (r.title.toLowerCase().includes(lowerQuery) ||
                r.description.toLowerCase().includes(lowerQuery))
        );
    },

    // Categories
    async getCategories(): Promise<Category[]> {
        await new Promise(resolve => setTimeout(resolve, 200));
        return mockCategories;
    },

    async getRecipesByCategory(categoryId: string): Promise<Recipe[]> {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockRecipes.filter(
            r => r.categoryId === categoryId && r.status === 'approved'
        );
    },

    // Favorites
    async getFavorites(): Promise<Recipe[]> {
        await new Promise(resolve => setTimeout(resolve, 300));
        if (!currentUser) throw new Error('Not authenticated');
        return mockRecipes.filter(r => userFavorites.includes(r.id));
    },

    async addFavorite(recipeId: string) {
        await new Promise(resolve => setTimeout(resolve, 200));
        if (!currentUser) throw new Error('Not authenticated');
        if (!userFavorites.includes(recipeId)) {
            userFavorites.push(recipeId);
        }
    },

    async removeFavorite(recipeId: string) {
        await new Promise(resolve => setTimeout(resolve, 200));
        if (!currentUser) throw new Error('Not authenticated');
        const index = userFavorites.indexOf(recipeId);
        if (index > -1) {
            userFavorites.splice(index, 1);
        }
    },

    // Admin
    async getPendingRecipes(): Promise<Recipe[]> {
        await new Promise(resolve => setTimeout(resolve, 300));
        if (currentUser?.role !== 'admin') throw new Error('Admin access required');
        return mockRecipes.filter(r => r.status === 'pending');
    },

    async approveRecipe(id: string): Promise<Recipe | null> {
        await new Promise(resolve => setTimeout(resolve, 300));
        if (currentUser?.role !== 'admin') throw new Error('Admin access required');
        const recipe = mockRecipes.find(r => r.id === id);
        if (recipe) {
            recipe.status = 'approved';
        }
        return recipe || null;
    },

    async rejectRecipe(id: string): Promise<Recipe | null> {
        await new Promise(resolve => setTimeout(resolve, 300));
        if (currentUser?.role !== 'admin') throw new Error('Admin access required');
        const recipe = mockRecipes.find(r => r.id === id);
        if (recipe) {
            recipe.status = 'rejected';
        }
        return recipe || null;
    },

    // Helper to check if recipe is favorited
    isFavorited(recipeId: string): boolean {
        return userFavorites.includes(recipeId);
    },
};
