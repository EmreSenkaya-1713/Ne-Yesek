import React, { useState } from 'react';
import { Check, X, Eye, Settings, Search } from 'lucide-react';
import { Recipe, ViewState, Category } from '../types';
import { MOCK_CATEGORIES } from '../constants';

interface AdminProps {
  recipes: Recipe[];
  onUpdateStatus: (id: string, status: 'published' | 'rejected') => void;
  onNavigate: (view: ViewState) => void;
}

const Admin: React.FC<AdminProps> = ({ recipes, onUpdateStatus, onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'approvals' | 'categories'>('approvals');
  const pendingRecipes = recipes.filter(r => r.status === 'pending');

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
           <h1 className="text-3xl font-black text-slate-900">Admin Paneli</h1>
           <p className="text-slate-500">İçerik ve kategori yönetimi.</p>
        </div>
      </div>

       {/* Tabs */}
      <div className="flex gap-8 mb-8 border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('approvals')}
          className={`flex items-center gap-2 pb-4 px-2 border-b-2 font-bold transition-colors ${
            activeTab === 'approvals' 
            ? 'border-primary text-primary' 
            : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Eye size={20} />
          Onay Bekleyenler ({pendingRecipes.length})
        </button>
        <button 
          onClick={() => setActiveTab('categories')}
          className={`flex items-center gap-2 pb-4 px-2 border-b-2 font-bold transition-colors ${
            activeTab === 'categories' 
            ? 'border-primary text-primary' 
            : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Settings size={20} />
          Kategori Yönetimi
        </button>
      </div>

      {activeTab === 'approvals' && (
        <div className="bg-white rounded-stitch shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <h3 className="font-bold text-slate-700">Bekleyen Tarif Listesi</h3>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input placeholder="Ara..." className="pl-9 pr-4 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-primary" />
            </div>
          </div>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-slate-500">
                <th className="p-4 font-medium">Görsel</th>
                <th className="p-4 font-medium">Tarif Adı</th>
                <th className="p-4 font-medium">Yazar</th>
                <th className="p-4 font-medium">Tarih</th>
                <th className="p-4 font-medium text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {pendingRecipes.length > 0 ? pendingRecipes.map(recipe => (
                <tr key={recipe.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <img src={recipe.image} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  </td>
                  <td className="p-4 font-bold text-slate-800">{recipe.title}</td>
                  <td className="p-4 text-slate-600">{recipe.authorName}</td>
                  <td className="p-4 text-slate-400">Bugün</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button 
                        onClick={() => onNavigate({ name: 'recipe-detail', recipeId: recipe.id })}
                        className="p-2 text-slate-500 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                        title="İncele"
                      >
                        <Eye size={18} />
                      </button>
                      <button 
                        onClick={() => onUpdateStatus(recipe.id, 'published')}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Onayla"
                      >
                        <Check size={18} />
                      </button>
                      <button 
                         onClick={() => onUpdateStatus(recipe.id, 'rejected')}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Reddet"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">Onay bekleyen tarif yok.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           <div className="flex items-center justify-center min-h-[120px] border-2 border-dashed border-gray-200 rounded-stitch text-slate-400 hover:text-primary hover:border-primary hover:bg-orange-50/50 cursor-pointer transition-all gap-2">
             <span className="font-bold">+ Kategori Ekle</span>
           </div>
           {MOCK_CATEGORIES.map(cat => (
             <div key={cat.id} className="bg-white p-6 rounded-stitch border border-gray-100 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="text-3xl">{cat.icon}</div>
                  <span className="font-bold text-slate-800">{cat.name}</span>
                </div>
                <button className="text-slate-400 hover:text-primary">Düzenle</button>
             </div>
           ))}
        </div>
      )}
    </div>
  );
};

export default Admin;