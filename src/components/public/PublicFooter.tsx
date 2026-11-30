import React from 'react';
import { 
  GraduationCap, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  ArrowUpRight 
} from 'lucide-react';
import { Instagram } from '../common/InstagramIcon';
import { SchoolSettings } from '../../types';

interface PublicFooterProps {
  settings: SchoolSettings;
  onNavigate: (tab: string) => void;
  onOpenLogin: () => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({
  settings,
  onNavigate,
  onOpenLogin
}) => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-bold text-white text-sm">
                {settings.name}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {settings.affiliation_no}
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Links</h4>
            <div className="flex flex-col space-y-1.5 text-xs text-slate-400">
              {['home', 'about', 'admissions', 'gallery', 'contact'].map(tab => (
                <button
                  key={tab}
                  onClick={() => {
                    onNavigate(tab);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-left hover:text-white capitalize transition-colors"
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Campus</h4>
            <div className="space-y-1.5 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">{settings.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <a href={`tel:${settings.phone}`} className="hover:text-white">{settings.phone}</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-white truncate">{settings.email}</a>
              </div>
            </div>
          </div>

          {/* Col 4 */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Portal</h4>
            <button
              onClick={onOpenLogin}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-all min-h-[40px]"
            >
              <span>ERP Login</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={settings.website}
                target="_blank"
                rel="noreferrer"
                className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl"
                aria-label="Website"
              >
                <Globe className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between items-center text-[11px] text-slate-500">
          <span>© {new Date().getFullYear()} {settings.name}</span>
          <span>Zero-Cost Cloud Architecture</span>
        </div>
      </div>
    </footer>
  );
};
