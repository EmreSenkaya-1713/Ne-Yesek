import React, { useState } from 'react';
import { Plus, BookOpen, Heart } from 'lucide-react';
import { Recipe, ViewState, User } from '../types';
import RecipeCard from '../components/RecipeCard';

interface DashboardProps {
  user: User;
  recipes: Recipe[];
  onNavigate: (view: ViewState) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, recipes, onNavigate, favorites, onToggleFavorite }) => {
  const [activeTab, setActiveTab] = useState<'my-recipes' | 'favorites'>('my-recipes');

  const myRecipes = recipes.filter(r => r.authorId === user.id);
  const favoriteRecipes = recipes.filter(r => favorites.includes(r.id));

  const displayRecipes = activeTab === 'my-recipes' ? myRecipes : favoriteRecipes;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-gray-100">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Mutfak Paneli</h1>
          <p className="text-slate-500 mt-2">Tariflerini yönet ve favorilerini incele.</p>
        </div>
        <button
          onClick={() => onNavigate({ name: 'create-recipe' })}
          className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-stitch shadow-lg shadow-orange-100 transition-colors"
        >
          <Plus size={20} />
          Yeni Tarif Ekle
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-8 mb-8 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('my-recipes')}
          className={`flex items-center gap-2 pb-4 px-2 border-b-2 font-bold transition-colors ${activeTab === 'my-recipes'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
        >
          <BookOpen size={20} />
          Tariflerim ({myRecipes.length})
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center gap-2 pb-4 px-2 border-b-2 font-bold transition-colors ${activeTab === 'favorites'
              ? 'border-primary text-primary'
              : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
        >
          <Heart size={20} />
          Favorilerim ({favoriteRecipes.length})
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeTab === 'my-recipes' && (
          <div
            onClick={() => onNavigate({ name: 'create-recipe' })}
            className="flex flex-col items-center justify-center min-h-[300px] border-2 border-dashed border-gray-200 rounded-stitch text-slate-400 hover:text-primary hover:border-primary hover:bg-orange-50/50 cursor-pointer transition-all gap-4 group"
          >
            <div className="p-4 bg-gray-50 rounded-full group-hover:bg-white transition-colors">
              <Plus size={32} />
            </div>
            <span className="font-bold text-lg">Yeni Tarif Oluştur</span>
          </div>
        )}

        {displayRecipes.map(recipe => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            isFavorite={favorites.includes(recipe.id)}
            onToggleFavorite={(e) => {
              e.stopPropagation();
              onToggleFavorite(recipe.id);
            }}
            onClick={() => onNavigate({ name: 'recipe-detail', recipeId: recipe.id })}
          />
        ))}

        {displayRecipes.length === 0 && activeTab !== 'my-recipes' && (
          <div className="col-span-full py-12 text-center text-slate-400">
            Henüz favori tarifin yok.
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;