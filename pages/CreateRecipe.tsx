import React, { useState } from 'react';
import { ArrowLeft, UploadCloud, Plus, Trash2 } from 'lucide-react';
import { ViewState, Recipe, Ingredient, Step } from '../types';

interface CreateRecipeProps {
  onNavigate: (view: ViewState) => void;
  onSubmit: (recipe: Omit<Recipe, 'id' | 'authorId' | 'authorName' | 'likes' | 'status'>) => void;
}

const CreateRecipe: React.FC<CreateRecipeProps> = ({ onNavigate, onSubmit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [prepTime, setPrepTime] = useState(15);
  const [categoryId, setCategoryId] = useState('1');
  
  const [ingredients, setIngredients] = useState<Ingredient[]>([{ name: '', amount: '' }]);
  const [steps, setSteps] = useState<Step[]>([{ order: 1, description: '' }]);

  const handleIngredientChange = (index: number, field: keyof Ingredient, value: string) => {
    const newIngs = [...ingredients];
    newIngs[index][field] = value;
    setIngredients(newIngs);
  };

  const addIngredient = () => setIngredients([...ingredients, { name: '', amount: '' }]);
  const removeIngredient = (idx: number) => setIngredients(ingredients.filter((_, i) => i !== idx));

  const handleStepChange = (index: number, value: string) => {
    const newSteps = [...steps];
    newSteps[index].description = value;
    setSteps(newSteps);
  };

  const addStep = () => setSteps([...steps, { order: steps.length + 1, description: '' }]);
  const removeStep = (idx: number) => setSteps(steps.filter((_, i) => i !== idx));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      description,
      image: image || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&q=80&w=800',
      categoryId,
      prepTime,
      ingredients: ingredients.filter(i => i.name),
      steps: steps.filter(s => s.description)
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <button 
        onClick={() => onNavigate({ name: 'dashboard' })}
        className="flex items-center gap-2 text-slate-500 hover:text-primary mb-6"
      >
        <ArrowLeft size={20} />
        İptal Et
      </button>

      <div className="bg-white rounded-stitch shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-black text-slate-900 mb-8">Yeni Tarif Oluştur</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
          
          {/* Main Info */}
          <div className="grid md:grid-cols-2 gap-8">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-bold text-slate-700">Tarif Adı</span>
                <input 
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-stitch focus:ring-2 focus:ring-primary focus:bg-white outline-none"
                  placeholder="Örn: Kremalı Mantar Çorbası"
                />
              </label>
              
              <label className="flex flex-col gap-2">
                <span className="text-sm font-bold text-slate-700">Açıklama</span>
                <textarea 
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-stitch focus:ring-2 focus:ring-primary focus:bg-white outline-none resize-none"
                  placeholder="Tarifiniz hakkında kısa bir hikaye..."
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                 <label className="flex flex-col gap-2">
                  <span className="text-sm font-bold text-slate-700">Hazırlama (dk)</span>
                  <input 
                    type="number"
                    value={prepTime}
                    onChange={e => setPrepTime(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-stitch outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>
                <label className="flex flex-col gap-2">
                  <span className="text-sm font-bold text-slate-700">Kategori</span>
                  <select 
                    value={categoryId}
                    onChange={e => setCategoryId(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-stitch outline-none focus:ring-2 focus:ring-primary appearance-none"
                  >
                    <option value="1">Kahvaltı</option>
                    <option value="2">Ana Yemek</option>
                    <option value="3">Tatlı</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Image Upload Placeholder */}
            <div className="relative flex flex-col items-center justify-center bg-gray-50 border-2 border-dashed border-gray-200 rounded-stitch min-h-[300px] hover:border-primary transition-colors group cursor-pointer">
              <UploadCloud size={48} className="text-slate-300 group-hover:text-primary transition-colors" />
              <p className="mt-4 font-bold text-slate-500 group-hover:text-primary">Fotoğraf Yükle</p>
              <p className="text-xs text-slate-400 mt-1">Sürükle bırak veya tıkla</p>
              {/* Fake input logic for prototype */}
              <input type="text" className="absolute bottom-4 opacity-0" value={image} onChange={() => {}} /> 
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Ingredients */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4">Malzemeler</h3>
            <div className="flex flex-col gap-3">
              {ingredients.map((ing, idx) => (
                <div key={idx} className="flex gap-3">
                   <input 
                    placeholder="Miktar (örn: 2 adet)"
                    value={ing.amount}
                    onChange={e => handleIngredientChange(idx, 'amount', e.target.value)}
                    className="w-1/3 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-primary"
                  />
                  <input 
                    placeholder="Malzeme Adı"
                    value={ing.name}
                    onChange={e => handleIngredientChange(idx, 'name', e.target.value)}
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-primary"
                  />
                  <button type="button" onClick={() => removeIngredient(idx)} className="text-red-400 hover:text-red-600">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
              <button 
                type="button" 
                onClick={addIngredient}
                className="self-start text-sm font-bold text-primary flex items-center gap-1 hover:underline mt-2"
              >
                <Plus size={16} /> Malzeme Ekle
              </button>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Steps */}
           <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4">Hazırlanış Adımları</h3>
            <div className="flex flex-col gap-4">
              {steps.map((step, idx) => (
                <div key={idx} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 shrink-0 mt-2">
                    {idx + 1}
                  </div>
                  <textarea 
                    placeholder="Adımı açıklayın..."
                    value={step.description}
                    onChange={e => handleStepChange(idx, e.target.value)}
                    rows={2}
                    className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-primary resize-none"
                  />
                  <button type="button" onClick={() => removeStep(idx)} className="text-red-400 hover:text-red-600 mt-2">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
              <button 
                type="button" 
                onClick={addStep}
                className="self-start text-sm font-bold text-primary flex items-center gap-1 hover:underline mt-2"
              >
                <Plus size={16} /> Adım Ekle
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
             <button 
              type="button" 
              onClick={() => onNavigate({ name: 'dashboard' })}
              className="px-6 py-3 font-bold text-slate-500 hover:bg-gray-50 rounded-stitch transition-colors"
            >
              Vazgeç
            </button>
            <button 
              type="submit"
              className="px-8 py-3 bg-primary hover:bg-primary-hover text-white font-bold rounded-stitch shadow-lg shadow-orange-200 transition-transform active:scale-95"
            >
              Tarifi Gönder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRecipe;