import React, { useState } from 'react';
import { Menu, X, ChefHat, User as UserIcon, LogOut } from 'lucide-react';
import { User, ViewState } from '../types';

interface HeaderProps {
  user: User | null;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, currentView, onNavigate, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleNav = (view: ViewState) => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
  };

  const navLinkClass = (isActive: boolean) =>
    `text-sm font-medium transition-colors hover:text-primary ${isActive ? 'text-primary' : 'text-slate-600'}`;

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => handleNav({ name: 'landing' })}
        >
          <img src="/favicon.png" alt="neyesek" className="w-8 h-8 rounded-lg" />
          <span className="text-xl font-bold tracking-tight text-slate-800">neyesek</span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <button
            onClick={() => handleNav({ name: 'landing' })}
            className={navLinkClass(currentView.name === 'landing')}
          >
            Anasayfa
          </button>

          {user && (
            <>
              <button
                onClick={() => handleNav({ name: 'dashboard' })}
                className={navLinkClass(currentView.name === 'dashboard')}
              >
                Favorilerim & Tariflerim
              </button>

              {user.role === 'admin' && (
                <button
                  onClick={() => handleNav({ name: 'admin' })}
                  className={navLinkClass(currentView.name === 'admin')}
                >
                  Admin Paneli
                </button>
              )}
            </>
          )}
        </nav>

        {/* User Actions */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700">Merhaba, {user.name}</span>
              <button
                onClick={onLogout}
                className="p-2 text-slate-500 hover:text-red-500 transition-colors"
                title="Çıkış Yap"
              >
                <LogOut size={20} />
              </button>
              <div className="w-8 h-8 bg-orange-100 text-primary rounded-full flex items-center justify-center">
                <UserIcon size={16} />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleNav({ name: 'auth', mode: 'signup' })}
                className="px-5 py-2.5 border border-primary text-primary text-sm font-bold rounded-stitch transition-colors hover:bg-orange-50"
              >
                Kayıt Ol
              </button>
              <button
                onClick={() => handleNav({ name: 'auth', mode: 'signin' })}
                className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white text-sm font-bold rounded-stitch transition-colors"
              >
                Giriş Yap
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-slate-600"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white">
          <div className="flex flex-col p-4 gap-4">
            <button
              onClick={() => handleNav({ name: 'landing' })}
              className="text-left font-medium text-slate-600"
            >
              Anasayfa
            </button>
            {user ? (
              <>
                <button
                  onClick={() => handleNav({ name: 'dashboard' })}
                  className="text-left font-medium text-slate-600"
                >
                  Favorilerim & Tariflerim
                </button>
                {user.role === 'admin' && (
                  <button
                    onClick={() => handleNav({ name: 'admin' })}
                    className="text-left font-medium text-primary"
                  >
                    Admin Paneli
                  </button>
                )}
                <div className="border-t border-gray-100 pt-4 flex items-center justify-between">
                  <span className="text-sm text-slate-500">{user.name}</span>
                  <button onClick={onLogout} className="text-sm font-bold text-red-500">Çıkış</button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => handleNav({ name: 'auth', mode: 'signup' })}
                  className="w-full py-3 border border-primary text-primary font-bold rounded-stitch"
                >
                  Kayıt Ol
                </button>
                <button
                  onClick={() => handleNav({ name: 'auth', mode: 'signin' })}
                  className="w-full py-3 bg-primary text-white font-bold rounded-stitch"
                >
                  Giriş Yap
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;