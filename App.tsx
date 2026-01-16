import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Landing from './pages/Landing';
import RecipeDetail from './pages/RecipeDetail';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import CreateRecipe from './pages/CreateRecipe';
import Admin from './pages/Admin';
import { ViewState, User, Recipe } from './types';
import { MOCK_RECIPES } from './constants';
import * as api from './api';

const API_BASE = 'http://localhost:5000/api';

const App: React.FC = () => {
  // Application State
  const [currentView, setCurrentView] = useState<ViewState>({ name: 'landing' });
  const [user, setUser] = useState<User | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const restoreSession = async () => {
      const token = api.getAuthToken();
      if (!token) return;

      try {
        const user = await api.getCurrentUser();
        if (user) {
          // Fetch user favorites to populate state
          const favorites = await api.getFavorites();
          const favoriteIds = favorites.map((r: any) => String(r.id));

          setUser({
            ...user,
            createdAt: new Date().toISOString(), // Mock if missing
            updatedAt: new Date().toISOString(),
            favorites: favoriteIds
          });
        }
      } catch (error) {
        console.error('Failed to restore session:', error);
        api.clearAuthToken();
      }
    };
    restoreSession();
  }, []);

  // Fetch recipes from API on mount
  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const response = await fetch(`${API_BASE}/recipes`);
        if (response.ok) {
          const data = await response.json();
          // Map API response to frontend Recipe type
          const mappedRecipes: Recipe[] = data.data
            .filter((r: any) => r && r.id)
            .map((r: any) => ({
              id: String(r.id),
              title: r.title || '',
              description: r.description || '',
              authorId: r.author_id ? String(r.author_id) : '1',
              authorName: r.author_name || 'Admin',
              categoryId: r.category_id ? String(r.category_id) : '1',
              categoryName: r.category_name || 'Genel',
              ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
              steps: Array.isArray(r.steps) ? r.steps : [],
              image: r.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800',
              prepTime: r.prep_time || 30,
              likes: r.likes || 0,
              status: r.status || 'approved'
            }));
          setRecipes(mappedRecipes);
        } else {
          // Fallback to mock data if API fails
          setRecipes(MOCK_RECIPES);
        }
      } catch (error) {
        console.error('Failed to fetch recipes:', error);
        setRecipes(MOCK_RECIPES);
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, []);

  // Handlers
  const handleLogin = async (loggedInUser: User) => {
    // Fetch favorites for the logged-in user to ensure state is correct
    try {
      const favorites = await api.getFavorites();
      const favoriteIds = favorites.map((r: any) => String(r.id));
      setUser({ ...loggedInUser, favorites: favoriteIds });
    } catch (error) {
      console.error('Failed to fetch favorites on login:', error);
      setUser(loggedInUser);
    }

    // Redirect based on role
    if (loggedInUser.role === 'admin') {
      setCurrentView({ name: 'admin' });
    } else {
      setCurrentView({ name: 'landing' });
    }
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setCurrentView({ name: 'landing' });
  };

  const handleToggleFavorite = async (recipeId: string) => {
    if (!user) {
      setCurrentView({ name: 'auth', mode: 'signin' });
      return;
    }

    const isFav = user.favorites.includes(recipeId);

    // Optimistic update
    let newFavs;
    if (isFav) {
      newFavs = user.favorites.filter(id => id !== recipeId);
    } else {
      newFavs = [...user.favorites, recipeId];
    }
    setUser({ ...user, favorites: newFavs });

    // API Call
    try {
      if (isFav) {
        await api.removeFavorite(recipeId);
      } else {
        await api.addFavorite(recipeId);
      }
    } catch (error) {
      console.error('Failed to update favorite:', error);
      // Revert on error
      setUser({ ...user, favorites: user.favorites });
    }
  };

  const handleCreateRecipe = (newRecipeData: any) => {
    if (!user) return;
    const newRecipe: Recipe = {
      ...newRecipeData,
      id: `r-${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      status: 'pending',
      likes: 0
    };
    setRecipes([newRecipe, ...recipes]);
    setCurrentView({ name: 'dashboard' });
  };

  const handleUpdateStatus = (id: string, status: 'published' | 'rejected') => {
    setRecipes(recipes.map(r => r.id === id ? { ...r, status } : r));
  };

  // View Routing Logic
  let viewContent;

  switch (currentView.name) {
    case 'landing':
      viewContent = (
        <Landing
          recipes={recipes}
          onNavigate={setCurrentView}
          favorites={user?.favorites || []}
          onToggleFavorite={handleToggleFavorite}
        />
      );
      break;

    case 'auth':
      viewContent = (
        <Auth
          onLogin={handleLogin}
          onNavigate={setCurrentView}
          initialMode={currentView.mode}
        />
      );
      break;

    case 'recipe-detail':
      const recipe = recipes.find(r => r.id === currentView.recipeId);
      if (recipe) {
        viewContent = (
          <RecipeDetail
            recipe={recipe}
            onNavigate={setCurrentView}
            isFavorite={user?.favorites.includes(recipe.id) || false}
            onToggleFavorite={() => handleToggleFavorite(recipe.id)}
          />
        );
      } else {
        viewContent = <div className="p-8 text-center">Tarif bulunamadı.</div>;
      }
      break;

    case 'dashboard':
      if (!user) {
        setCurrentView({ name: 'auth', mode: 'signin' });
      } else {
        viewContent = (
          <Dashboard
            user={user}
            recipes={recipes}
            onNavigate={setCurrentView}
            favorites={user.favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        );
      }
      break;

    case 'create-recipe':
      if (!user) {
        setCurrentView({ name: 'auth', mode: 'signin' });
      } else {
        viewContent = (
          <CreateRecipe
            onNavigate={setCurrentView}
            onSubmit={handleCreateRecipe}
          />
        );
      }
      break;

    case 'admin':
      if (user?.role !== 'admin') {
        // Security fallback
        viewContent = <div className="p-8 text-center text-red-500">Yetkisiz erişim.</div>;
      } else {
        viewContent = (
          <Admin
            recipes={recipes}
            onUpdateStatus={handleUpdateStatus}
            onNavigate={setCurrentView}
          />
        );
      }
      break;

    default:
      viewContent = <div>Sayfa bulunamadı</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header
        user={user}
        currentView={currentView}
        onNavigate={setCurrentView}
        onLogout={handleLogout}
      />
      <main className="flex-1">
        {viewContent}
      </main>

      {/* Simple Footer */}
      <footer className="bg-white border-t border-gray-100 py-8 text-center text-slate-400 text-sm">
        <p>© 2024 Stitch Recipes. Tüm hakları saklıdır.</p>
      </footer>
    </div>
  );
};

export default App;