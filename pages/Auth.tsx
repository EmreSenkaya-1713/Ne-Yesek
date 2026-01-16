import React, { useState } from 'react';
import { ChefHat } from 'lucide-react';
import { User, ViewState } from '../types';
import * as api from '../api';

interface AuthProps {
  onLogin: (user: User) => void;
  onNavigate: (view: ViewState) => void;
  initialMode?: 'signin' | 'signup';
}

const Auth: React.FC<AuthProps> = ({ onLogin, onNavigate, initialMode = 'signin' }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        const response = await api.login({ email, password });
        onLogin(response.user as User);
      } else {
        const response = await api.signup({ name: name || email.split('@')[0], email, password });
        onLogin(response.user as User);
      }
    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-stitch shadow-xl p-8 border border-gray-100">
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-orange-50 rounded-full text-primary mb-4">
            <ChefHat size={32} />
          </div>
          <h2 className="text-2xl font-black text-slate-800">
            {mode === 'signin' ? 'Tekrar Hoşgeldin' : 'Aramıza Katıl'}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            {mode === 'signin' ? 'Hesabına giriş yap ve tarifleri keşfet.' : 'Lezzetli bir yolculuğa başla.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">İsim</label>
              <input
                type="text"
                required={mode === 'signup'}
                className="w-full px-4 py-3 rounded-stitch border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                placeholder="Adınız"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">Email</label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 rounded-stitch border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
              placeholder="ornek@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">Şifre</label>
            <input
              type="password"
              required
              className="w-full px-4 py-3 rounded-stitch border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 bg-primary hover:bg-primary-hover text-white font-bold rounded-stitch shadow-lg shadow-orange-200 transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Yükleniyor...' : (mode === 'signin' ? 'Giriş Yap' : 'Kayıt Ol')}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-sm text-slate-500">
            {mode === 'signin' ? 'Hesabın yok mu?' : 'Zaten hesabın var mı?'}
            <button
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              className="ml-2 font-bold text-primary hover:underline"
            >
              {mode === 'signin' ? 'Kayıt Ol' : 'Giriş Yap'}
            </button>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Auth;