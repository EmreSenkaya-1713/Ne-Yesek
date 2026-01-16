import React from 'react';
import { Clock, Heart, ChefHat } from 'lucide-react';
import { Recipe } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent) => void;
  onClick: () => void;
  matchCount?: number; // Optional: show how many ingredients matched
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, isFavorite, onToggleFavorite, onClick, matchCount }) => {
  return (
    <article
      onClick={onClick}
      className="group relative flex flex-col overflow-hidden rounded-stitch bg-white border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer hover:-translate-y-1"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
        <img
          src={recipe.image}
          alt={recipe.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {matchCount !== undefined && matchCount > 0 && (
          <div className="absolute top-3 left-3 bg-green-500/90 text-white text-xs font-bold px-2.5 py-1 rounded-md backdrop-blur-sm shadow-sm">
            {matchCount} Malzeme Eşleşti
          </div>
        )}
        <button
          onClick={onToggleFavorite}
          className={`absolute top-3 right-3 p-2 rounded-full transition-colors backdrop-blur-sm ${isFavorite ? 'bg-primary text-white' : 'bg-black/40 text-white hover:bg-primary'
            }`}
        >
          <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        <div className="flex justify-between items-start">
          <h4 className="text-lg font-bold text-slate-800 group-hover:text-primary transition-colors line-clamp-1">
            {recipe.title}
          </h4>
        </div>

        <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed">
          {recipe.description}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-100">
          <div className="flex items-center gap-4 text-sm text-slate-400 font-medium">
            <div className="flex items-center gap-1.5">
              <Clock size={16} />
              <span>{recipe.prepTime} dk</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ChefHat size={16} />
              <span>Kolay</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default RecipeCard;