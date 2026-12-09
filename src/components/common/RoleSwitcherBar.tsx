import React from 'react';
import { 
  Users, 
  RotateCcw, 
  Globe, 
  LogOut, 
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../services/db';
import { LanguageSwitcher } from './LanguageSwitcher';

interface RoleSwitcherBarProps {
  onBackToWebsite: () => void;
}

export const RoleSwitcherBar: React.FC<RoleSwitcherBarProps> = ({ onBackToWebsite }) => {
  const { currentUser, switchUser, logout, availableUsers, refreshUserData } = useAuth();

  const handleReset = () => {
    if (window.confirm('Reset demo database to seed state? All test modifications will be restored to defaults.')) {
      db.resetToDefault();
      refreshUserData();
      alert('Database reset successfully!');
      window.location.reload();
    }
  };

  return (
    <div className="bg-slate-950/95 text-slate-200 border-b border-white/10 text-xs py-2 px-3 sm:px-4 shadow-[0_4px_20px_rgba(0,0,0,0.2)] backdrop-blur-2xl no-print sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Active user status pill */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-2 w-2 relative shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="hidden md:inline text-slate-400 font-medium">Logged in:</span>
          <span className="font-bold text-white tracking-tight truncate max-w-[110px] sm:max-w-[180px] md:max-w-none">
            {currentUser?.full_name}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${
            currentUser?.role === 'ADMIN' 
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
              : currentUser?.role === 'ACCOUNTANT'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : currentUser?.role === 'TEACHER'
              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
          }`}>
            {currentUser?.role}
          </span>
        </div>

        {/* Quick Switch Dropdown & Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <LanguageSwitcher />

          {import.meta.env.DEV && (
            <div className="flex items-center">
              <select
                value={currentUser?.id || ''}
                onChange={e => switchUser(e.target.value)}
                className="bg-slate-900 text-white text-xs rounded-xl px-2.5 py-1.5 border border-white/15 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer max-w-[130px] sm:max-w-[200px] truncate"
                title="Switch Demo Role (Dev Only)"
              >
                <optgroup label="Super Admin">
                  {availableUsers.filter(u => u.role === 'ADMIN').map(u => (
                    <option key={u.id} value={u.id}>{u.full_name} ({u.username})</option>
                  ))}
                </optgroup>
                <optgroup label="Accountant / Fee Incharge">
                  {availableUsers.filter(u => u.role === 'ACCOUNTANT').map(u => (
                    <option key={u.id} value={u.id}>{u.full_name} ({u.username})</option>
                  ))}
                </optgroup>
                <optgroup label="Teachers">
                  {availableUsers.filter(u => u.role === 'TEACHER').map(u => (
                    <option key={u.id} value={u.id}>{u.full_name} ({u.username})</option>
                  ))}
                </optgroup>
                <optgroup label="Students / Parents">
                  {availableUsers.filter(u => u.role === 'STUDENT').map(u => (
                    <option key={u.id} value={u.id}>{u.full_name} ({u.username})</option>
                  ))}
                </optgroup>
              </select>
            </div>
          )}

          <button
            onClick={onBackToWebsite}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 hover:text-white rounded-xl transition-all text-xs font-semibold border border-blue-500/40 min-h-[32px]"
            title="Toggle between Public Website and ERP Dashboard"
          >
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">Toggle Site / ERP</span>
            <span className="sm:hidden">Site</span>
          </button>

          {import.meta.env.DEV && (
            <button
              onClick={handleReset}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white rounded-xl transition-all text-xs font-semibold border border-white/10 min-h-[32px]"
              title="Reset Database to Seed State"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Reset</span>
            </button>
          )}

          <button
            onClick={logout}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded-xl transition-all text-xs font-semibold border border-rose-800/60 min-h-[32px]"
            title="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};
