import React from 'react';
import { User } from '../types';
import {
  BookOpen,
  Sparkles,
  Zap,
  User as UserIcon,
  LogOut,
  Bell,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface HeaderProps {
  user: User | null;
  geminiKeySet: boolean;
  onOpenAuth: () => void;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  geminiKeySet,
  onOpenAuth,
  onLogout,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#0f172a] border-b border-slate-700/50 text-slate-200 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Branding */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center font-bold">
              <Zap className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sky-400 font-black text-xl tracking-tighter uppercase">
                  FACILITLYING
                </span>
                <span className="text-[10px] font-mono text-slate-500 uppercase">
                  v1.0.4
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                Automação de Marketing com IA & Leads WhatsApp
              </p>
            </div>
          </div>

          {/* Center Info / Status Pill */}
          <div className="hidden md:flex items-center space-x-3 bg-slate-800/50 px-3.5 py-1.5 rounded-lg border border-slate-700 text-xs">
            <div className="flex items-center space-x-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-slate-400 font-medium">Status da IA:</span>
              {geminiKeySet ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1 text-xs">
                  Gemini Pro: Ativa
                </span>
              ) : (
                <span className="text-amber-400 font-bold flex items-center gap-1 text-xs">
                  Gemini API Ativa
                </span>
              )}
            </div>
            <span className="text-slate-700">|</span>
            <div className="text-slate-400 font-medium text-xs">
              Tiledesk Webhook: <span className="text-sky-400 font-bold">Conectado</span>
            </div>
          </div>

          {/* Right User Controls */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveTab('ebooks')}
              className="hidden sm:inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md shadow-sky-600/20"
            >
              <Sparkles className="w-4 h-4 text-sky-100" />
              <span>Novo eBook com IA</span>
            </button>

            {user ? (
              <div className="flex items-center space-x-2 bg-[#1e293b] border border-slate-700 rounded-lg p-1.5">
                <div className="w-8 h-8 rounded-md bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs border border-sky-500/30">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden lg:block text-left pr-2">
                  <p className="text-xs font-bold text-white leading-tight">{user.name}</p>
                  <p className="text-[10px] text-emerald-400 uppercase font-semibold">Conectado</p>
                </div>
                <button
                  onClick={onLogout}
                  title="Sair"
                  className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-md transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-[#1e293b] hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
              >
                <UserIcon className="w-4 h-4 text-sky-400" />
                <span>Entrar</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
