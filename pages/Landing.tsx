import React, { useState, useMemo } from 'react';
import { Search, X, Plus } from 'lucide-react';
import { Recipe, ViewState } from '../types';
import RecipeCard from '../components/RecipeCard';

interface LandingProps {
  recipes: Recipe[];
  onNavigate: (view: ViewState) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

const Landing: React.FC<LandingProps> = ({ recipes, onNavigate, favorites, onToggleFavorite }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Common Turkish ingredients for autocomplete
  const commonIngredients = [
    'Domates', 'Soğan', 'Sarımsak', 'Patates', 'Havuç', 'Biber', 'Patlıcan', 'Kabak',
    'Tavuk', 'Dana Eti', 'Kuzu Eti', 'Kıyma', 'Balık', 'Karides',
    'Yumurta', 'Süt', 'Yoğurt', 'Peynir', 'Tereyağı', 'Krema',
    'Makarna', 'Pirinç', 'Bulgur', 'Un', 'Ekmek',
    'Zeytinyağı', 'Tuz', 'Karabiber', 'Pul Biber', 'Kimyon', 'Kekik',
    'Limon', 'Maydanoz', 'Dereotu', 'Nane', 'Fesleğen',
    'Salatalık', 'Marul', 'Ispanak', 'Brokoli', 'Karnabahar',
    'Elma', 'Muz', 'Portakal', 'Çilek', 'Kayısı'
  ];

  const filteredSuggestions = commonIngredients
    .filter(ing =>
      ing.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !ingredients.includes(ing) &&
      searchTerm.length > 0
    )
    .sort((a, b) => {
      const aStartsWith = a.toLowerCase().startsWith(searchTerm.toLowerCase());
      const bStartsWith = b.toLowerCase().startsWith(searchTerm.toLowerCase());
      if (aStartsWith && !bStartsWith) return -1;
      if (!aStartsWith && bStartsWith) return 1;
      return a.localeCompare(b, 'tr');
    })
    .slice(0, 6);

  const handleAddIngredient = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (searchTerm.trim() && !ingredients.includes(searchTerm.trim())) {
      setIngredients([...ingredients, searchTerm.trim()]);
      setSearchTerm('');
    }
  };

  const removeIngredient = (ing: string) => {
    setIngredients(ingredients.filter(i => i !== ing));
  };

  // Logic: Filter recipes that contain *any* of the input ingredients
  // Sort by number of matches
  const filteredRecipes = useMemo(() => {
    const published = recipes.filter(r => r.status === 'approved');

    if (ingredients.length === 0) return published;

    return published.map(recipe => {
      const matchCount = ingredients.reduce((count, ing) => {
        const hasIngredient = recipe.ingredients.some(ri =>
          ri.name.toLowerCase().includes(ing.toLowerCase())
        );
        return count + (hasIngredient ? 1 : 0);
      }, 0);
      return { ...recipe, matchCount };
    })
      .filter(r => r.matchCount > 0)
      .sort((a, b) => b.matchCount - a.matchCount);
  }, [recipes, ingredients]);

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative py-20 px-4 flex flex-col items-center bg-slate-900 overflow-hidden">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[url('https://images.unsplash.com/photo-1495195134817-aeb325a55b65?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 to-slate-900"></div>

        <div className="relative z-10 w-full max-w-3xl flex flex-col gap-8 text-center">
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
            Bugün ne <span className="text-primary">pişirelim?</span>
          </h2>
          <p className="text-slate-300 text-lg md:text-xl font-light">
            Elinizdeki malzemeleri girin, size en uygun tarifleri bulalım.
          </p>

          {/* Search Component */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-2 shadow-2xl">
            <div className="flex flex-wrap gap-2 px-2 pt-2 mb-2">
              {ingredients.map(ing => (
                <div key={ing} className="flex h-8 items-center gap-x-1 rounded-full bg-primary text-white pl-3 pr-2 animate-in fade-in zoom-in duration-200">
                  <span className="text-sm font-medium capitalize">{ing}</span>
                  <button
                    onClick={() => removeIngredient(ing)}
                    className="flex items-center justify-center rounded-full hover:bg-white/20 p-0.5 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddIngredient} className="relative">
              <div className="flex items-center">
                <Search className="absolute left-4 text-slate-400 pointer-events-none" size={20} />
                <input
                  className="w-full bg-transparent border-none text-white placeholder-slate-400 focus:ring-0 text-lg h-14 pl-12 pr-32 outline-none"
                  placeholder="Malzeme ekle (örn. Domates, Yumurta...)"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 300)}
                />
                <div className="absolute right-2 flex items-center gap-2">
                  <button
                    type="submit"
                    className="bg-primary hover:bg-primary-hover text-white rounded-lg px-4 py-2 text-sm font-bold transition-colors flex items-center gap-2"
                  >
                    <Plus size={16} /> Ekle
                  </button>
                </div>
              </div>

              {/* Autocomplete Dropdown */}
              {showSuggestions && filteredSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                  {filteredSuggestions.map((suggestion, index) => (
                    <button
                      key={suggestion}
                      type="button"
                      className="w-full px-4 py-3 text-left text-slate-700 hover:bg-orange-50 hover:text-primary transition-colors"
                      onClick={() => {
                        setIngredients([...ingredients, suggestion]);
                        setSearchTerm('');
                        setShowSuggestions(false);
                      }}
                    >
                      <span className="font-medium">{suggestion}</span>
                    </button>
                  ))}
                </div>
              )}
            </form>
          </div>

          <div className="flex flex-wrap justify-center gap-2 text-sm text-slate-400">
            <span>Popüler:</span>
            {['Patates', 'Tavuk', 'Makarna', 'Soğan'].map(p => (
              <button
                key={p}
                onClick={() => {
                  if (!ingredients.includes(p)) setIngredients([...ingredients, p]);
                }}
                className="hover:text-primary underline decoration-dotted underline-offset-4"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="container mx-auto px-4 py-12 flex-1 min-h-[500px]">
        <div className="flex items-center justify-between border-b border-gray-100 pb-6 mb-8">
          <h3 className="text-2xl font-bold text-slate-800">
            {ingredients.length > 0 ? 'Eşleşen Tarifler' : 'Son Eklenenler'}
          </h3>
          <span className="text-sm text-slate-500 font-medium bg-gray-100 px-3 py-1 rounded-full">
            {filteredRecipes.length} sonuç
          </span>
        </div>

        {filteredRecipes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredRecipes.map(recipe => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={favorites.includes(recipe.id)}
                onToggleFavorite={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(recipe.id);
                }}
                onClick={() => onNavigate({ name: 'recipe-detail', recipeId: recipe.id })}
                matchCount={'matchCount' in recipe ? (recipe as any).matchCount : 0}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-stitch border border-dashed border-gray-200">
            <div className="text-6xl mb-4">🥗</div>
            <h4 className="text-xl font-bold text-slate-700 mb-2">Tarif Bulunamadı</h4>
            <p className="text-slate-500">
              Girdiğiniz malzemelerle eşleşen tarif yok. Malzemeleri değiştirmeyi deneyin.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Landing;