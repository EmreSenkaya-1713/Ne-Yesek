import React from 'react';
import { ArrowLeft, Clock, Flame, Users, Heart, Share2 } from 'lucide-react';
import { Recipe, ViewState } from '../types';

interface RecipeDetailProps {
  recipe: Recipe;
  onNavigate: (view: ViewState) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

const RecipeDetail: React.FC<RecipeDetailProps> = ({ recipe, onNavigate, isFavorite, onToggleFavorite }) => {
  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <button 
        onClick={() => onNavigate({ name: 'landing' })}
        className="flex items-center gap-2 text-slate-500 hover:text-primary mb-6 transition-colors font-medium"
      >
        <ArrowLeft size={20} />
        Geri Dön
      </button>

      {/* Header Card */}
      <div className="bg-white rounded-stitch shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="grid md:grid-cols-2 gap-0">
          <div className="h-[300px] md:h-auto bg-gray-100">
            <img 
              src={recipe.image} 
              alt={recipe.title} 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 flex flex-col justify-center gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 bg-orange-100 text-primary text-xs font-bold uppercase tracking-wider rounded-full">
                  Tarif
                </span>
                <span className="text-xs text-slate-400">{recipe.status === 'published' ? 'Yayınlandı' : 'Taslak'}</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">{recipe.title}</h1>
              <p className="text-slate-600 leading-relaxed text-lg">{recipe.description}</p>
            </div>

            <div className="flex items-center gap-6 py-6 border-y border-gray-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-slate-50 rounded-full text-slate-400">
                  <Clock size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Süre</p>
                  <p className="font-bold text-slate-700">{recipe.prepTime} dk</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                 <div className="p-2 bg-slate-50 rounded-full text-slate-400">
                  <Flame size={20} />
                </div>
                 <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Zorluk</p>
                  <p className="font-bold text-slate-700">Orta</p>
                </div>
              </div>
               <div className="flex items-center gap-2">
                 <div className="p-2 bg-slate-50 rounded-full text-slate-400">
                  <Users size={20} />
                </div>
                 <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Kişi</p>
                  <p className="font-bold text-slate-700">2-4</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
               <button 
                onClick={onToggleFavorite}
                className={`flex-1 h-12 rounded-stitch font-bold flex items-center justify-center gap-2 transition-all ${
                  isFavorite 
                  ? 'bg-primary text-white shadow-lg shadow-orange-200' 
                  : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
                {isFavorite ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
              </button>
              <button className="h-12 w-12 flex items-center justify-center rounded-stitch border border-gray-200 hover:bg-gray-50 text-slate-600 transition-colors">
                <Share2 size={20} />
              </button>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <span>Tarif Sahibi:</span>
              <span className="font-bold text-slate-700">{recipe.authorName}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-8">
        {/* Ingredients Column */}
        <div className="md:col-span-4">
          <div className="bg-white p-6 rounded-stitch border border-gray-100 sticky top-24">
             <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              Malzemeler
              <span className="text-sm font-normal text-slate-400 ml-auto">{recipe.ingredients.length} adet</span>
            </h3>
            <ul className="flex flex-col gap-4">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                  <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0"></div>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700">{ing.name}</span>
                    <span className="text-sm text-slate-500">{ing.amount}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Steps Column */}
        <div className="md:col-span-8">
          <div className="bg-white p-8 rounded-stitch border border-gray-100">
             <h3 className="text-xl font-bold text-slate-800 mb-8">Hazırlanışı</h3>
             <div className="flex flex-col gap-8 relative">
               {/* Vertical line connection */}
               <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-gray-100 hidden md:block"></div>
               
               {recipe.steps.map((step, idx) => (
                 <div key={idx} className="flex gap-6 relative">
                    <div className="shrink-0 z-10">
                      <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-md ring-4 ring-white">
                        {step.order}
                      </div>
                    </div>
                    <div className="flex-1 pt-1">
                      <p className="text-slate-600 text-lg leading-relaxed">{step.description}</p>
                    </div>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeDetail;