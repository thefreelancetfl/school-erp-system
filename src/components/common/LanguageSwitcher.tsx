import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const LanguageSwitcher: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className={`inline-flex items-center p-0.5 bg-slate-800/80 rounded-full border border-white/15 text-xs shadow-inner ${className}`}>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`px-2.5 py-1 rounded-full font-bold transition-all text-[11px] ${
          language === 'en'
            ? 'bg-blue-600 text-white shadow-sm'
            : 'text-slate-400 hover:text-white'
        }`}
        title="English"
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('hi')}
        className={`px-2.5 py-1 rounded-full font-bold transition-all text-[11px] ${
          language === 'hi'
            ? 'bg-emerald-600 text-white shadow-sm'
            : 'text-slate-400 hover:text-white'
        }`}
        title="हिंदी (Hindi)"
      >
        हिन्दी
      </button>
    </div>
  );
};
