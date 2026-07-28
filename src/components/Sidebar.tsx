import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Share2,
  MessageSquare,
  Send,
  Users,
  Settings,
  HelpCircle,
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  leadsCount: number;
  ebooksCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  leadsCount,
  ebooksCount,
}) => {
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard Geral',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'ebooks',
      label: 'Criador de eBooks IA',
      icon: BookOpen,
      badge: ebooksCount > 0 ? String(ebooksCount) : 'Novo',
      highlight: true,
    },
    {
      id: 'automation',
      label: 'Automação Redes Sociais',
      icon: Share2,
      badge: 'Ativo',
    },
    {
      id: 'tiledesk',
      label: 'Funil Tiledesk & WhatsApp',
      icon: MessageSquare,
      badge: null,
    },
    {
      id: 'telegram',
      label: 'Bot Telegram Conversão',
      icon: Send,
      badge: 'NOVO',
      highlight: true,
    },
    {
      id: 'leads',
      label: 'Gerenciador de Leads',
      icon: Users,
      badge: String(leadsCount),
    },
    {
      id: 'settings',
      label: 'Configurações',
      icon: Settings,
      badge: null,
    },
    {
      id: 'docs',
      label: 'Guia & Documentação',
      icon: HelpCircle,
      badge: 'Ajuda',
    },
  ];

  return (
    <aside className="w-full md:w-60 bg-[#1e293b] border-r border-slate-700/50 p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-5">
        <div className="px-2 py-1">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Navegação do Sistema
          </p>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-sky-400' : item.highlight ? 'text-sky-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                      isActive
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                        : item.highlight
                        ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tiledesk & WhatsApp Quick Status Box */}
      <div className="mt-8 p-3 rounded-lg bg-slate-800/50 border border-slate-700 text-left">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-bold text-sky-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            Tiledesk WhatsApp
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
        </div>
        <p className="text-[11px] text-slate-400 leading-snug mb-2">
          Integrado para converter leads em vendas via Kiwify/Hotmart.
        </p>
        <button
          onClick={() => setActiveTab('tiledesk')}
          className="w-full flex items-center justify-center space-x-1 text-[11px] font-bold text-sky-400 hover:text-sky-300 transition-colors"
        >
          <span>Ver Funil de Vendas</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
