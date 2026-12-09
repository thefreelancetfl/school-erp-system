import React, { useState } from 'react';
import { 
  GraduationCap, 
  Lock, 
  User as UserIcon, 
  ArrowLeft, 
  AlertCircle,
  KeyRound,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SchoolSettings } from '../../types';

interface LoginPageProps {
  settings: SchoolSettings;
  onBackToPublic: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ settings, onBackToPublic }) => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(username, password);
      if (!result.ok) {
        setError(result.error || 'Invalid username or password.');
      }
    } catch (err) {
      setError('Login error. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Apple Keynote Ambient Flares */}
      <div className="apple-flare-blue top-1/4 left-1/3 w-[550px] h-[550px] opacity-40" />
      <div className="apple-flare-purple bottom-10 right-1/4 w-[500px] h-[500px] opacity-40" />

      {/* Back button */}
      <div className="absolute top-6 left-6 z-10">
        <button
          onClick={onBackToPublic}
          className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white rounded-2xl text-xs font-semibold backdrop-blur-xl transition-all border border-white/15 min-h-[44px] shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Website</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-500 mx-auto flex items-center justify-center text-white shadow-[0_8px_30px_rgba(79,70,229,0.4)]">
          <GraduationCap className="w-9 h-9" />
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">
          School ERP Portal
        </h2>
        <p className="text-xs text-slate-400 font-medium">{settings.name}</p>
      </div>

      {/* macOS Window Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="apple-card-dark py-8 px-6 sm:px-8 space-y-6">
          {error && (
            <div className="p-3.5 bg-rose-950/70 border border-rose-800 text-rose-200 text-xs rounded-2xl flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/10 border border-white/15 rounded-2xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] backdrop-blur-md"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/10 border border-white/15 rounded-2xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[44px] backdrop-blur-md"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="apple-btn-primary w-full py-3.5 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 min-h-[46px] disabled:opacity-50"
            >
              <KeyRound className="w-4 h-4" />
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            </button>
          </form>

          {/* Quick 1-Tap Demo Switcher (Dev Mode Only) */}
          {import.meta.env.DEV && (
            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">
                1-Tap Demo Access (Dev)
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin', 'admin123')}
                  className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-center transition-all min-h-[44px]"
                >
                  <div className="text-blue-400 font-bold text-xs">Admin</div>
                  <div className="text-[10px] text-slate-400">admin</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('teacher1', 'teacher123')}
                  className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-center transition-all min-h-[44px]"
                >
                  <div className="text-emerald-400 font-bold text-xs">Teacher</div>
                  <div className="text-[10px] text-slate-400">teacher1</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('student1', 'student123')}
                  className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-center transition-all min-h-[44px]"
                >
                  <div className="text-amber-400 font-bold text-xs">Student</div>
                  <div className="text-[10px] text-slate-400">student1</div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
