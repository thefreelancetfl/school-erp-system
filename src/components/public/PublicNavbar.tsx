import React, { useState } from 'react';
import { 
  GraduationCap, 
  LogIn, 
  Menu, 
  X, 
  Sparkles,
  Home,
  Info,
  FileText,
  Image as ImageIcon,
  Mail,
  ChevronRight
} from 'lucide-react';
import { SchoolSettings } from '../../types';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { useLanguage } from '../../context/LanguageContext';

interface PublicNavbarProps {
  settings: SchoolSettings;
  activeTab: string;
  onNavigate: (tab: string) => void;
  onOpenLogin: () => void;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = ({
  settings,
  activeTab,
  onNavigate,
  onOpenLogin
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, language } = useLanguage();

  const navLinks = [
    { id: 'home', label: t('home'), icon: Home },
    { id: 'about', label: t('about'), icon: Info },
    { id: 'admissions', label: t('admissions'), icon: FileText },
    { id: 'gallery', label: t('gallery'), icon: ImageIcon },
    { id: 'contact', label: t('contact'), icon: Mail },
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Floating Apple-Grade Frosted Capsule Header */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2 transition-all">
        <div className="max-w-6xl mx-auto rounded-3xl bg-white/75 backdrop-blur-2xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.06),0_1px_3px_rgb(0,0,0,0.04)] px-4 sm:px-6">
          <div className="flex justify-between items-center h-16 sm:h-18">
            
            {/* Logo & School Title */}
            <div 
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-3 cursor-pointer group select-none"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-[0_4px_14px_rgba(79,70,229,0.35)] group-hover:scale-105 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="text-left min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-tight group-hover:text-blue-600 transition-colors truncate max-w-[140px] sm:max-w-xs md:max-w-none">
                    {settings.name}
                  </h1>
                </div>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-400 leading-none mt-0.5">
                  {settings.affiliation_no}
                </p>
              </div>
            </div>

            {/* macOS Segmented Capsule Navigation */}
            <nav className="hidden md:flex items-center p-1 bg-slate-100/70 rounded-full border border-slate-200/50 shadow-inner">
              {navLinks.map(link => {
                const isActive = activeTab === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => handleNavClick(link.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.08)] font-bold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Buttons: Apple System Accents */}
            <div className="hidden md:flex items-center gap-2">
              <LanguageSwitcher />
              <button
                onClick={() => handleNavClick('admissions')}
                className="inline-flex px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50/80 hover:bg-blue-100/80 rounded-2xl border border-blue-200/50 transition-all min-h-[36px] items-center"
              >
                {t('apply_now')}
              </button>
              <button
                onClick={onOpenLogin}
                className="apple-btn-primary flex items-center gap-1.5 px-3.5 py-1.5 text-white text-xs font-semibold min-h-[36px]"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('portal_login')}</span>
              </button>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-2 md:hidden">
              <LanguageSwitcher />
              <button
                onClick={onOpenLogin}
                className="apple-btn-primary px-3 py-1.5 text-xs font-semibold text-white flex items-center gap-1.5 min-h-[36px]"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('portal_login')}</span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-600 hover:bg-slate-100/80 rounded-2xl min-h-[40px] min-w-[40px] flex items-center justify-center"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Sheet */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 max-w-6xl mx-auto rounded-3xl bg-white/90 backdrop-blur-2xl border border-white/80 p-3 space-y-1 shadow-[0_20px_50px_rgba(0,0,0,0.1)] animate-in slide-in-from-top-2 duration-200">
            {navLinks.map(link => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${
                  activeTab === link.id
                    ? 'bg-blue-50/80 text-blue-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <link.icon className="w-4 h-4 text-slate-500" />
                  <span>{link.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Apple-Style Mobile Floating Bottom Capsule Bar */}
      <nav className="fixed bottom-3 left-3 right-3 z-40 max-w-md mx-auto rounded-full bg-white/80 backdrop-blur-2xl border border-white/80 px-3 py-1 flex justify-around items-center md:hidden shadow-[0_12px_40px_rgba(0,0,0,0.12),0_1px_3px_rgba(0,0,0,0.06)] no-print">
        {navLinks.map(link => {
          const isActive = activeTab === link.id;
          return (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-full text-[10px] font-semibold min-h-[44px] transition-all ${
                isActive ? 'text-blue-600 font-bold' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <link.icon className={`w-4 h-4 ${isActive ? 'text-blue-600 scale-110' : 'text-slate-400'} transition-transform`} />
              <span className="mt-0.5">{link.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
