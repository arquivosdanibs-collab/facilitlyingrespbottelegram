import React from 'react';
import { DashboardStats, Ebook, Lead } from '../types';
import { ConversionReportPanel } from './ConversionReportPanel';
import {
  BookOpen,
  Users,
  Flame,
  TrendingUp,
  DollarSign,
  Download,
  Send,
  Sparkles,
  ArrowRight,
  Instagram,
  Video,
  Facebook,
  CheckCircle2,
  Clock,
  MessageSquare
} from 'lucide-react';
import { downloadEbookPDF } from '../utils/pdfGenerator';

interface DashboardViewProps {
  stats: DashboardStats | null;
  ebooks: Ebook[];
  leads: Lead[];
  onNavigate: (tab: string) => void;
  onSendToTiledesk: (leadId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  ebooks,
  leads,
  onNavigate,
  onSendToTiledesk,
}) => {
  return (
    <div className="space-y-8">
      
      {/* Action Banner / Hero Card */}
      <div className="bg-gradient-to-br from-sky-600 to-indigo-700 p-6 sm:p-8 rounded-2xl shadow-xl border border-sky-500/20 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold mb-3 border border-white/30 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-sky-200" />
            <span>FACILITLYING • Automação Inteligente de Marketing</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
            Centro de Controle de Leads & Vendas
          </h1>
          <p className="text-slate-100 text-sm leading-relaxed mb-6 max-w-2xl">
            Crie eBooks persuasivos com Inteligência Artificial, atraia e engaje leads ativamente no Instagram, TikTok e Facebook, e converta automaticamente via Tiledesk no WhatsApp.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('ebooks')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-white text-indigo-700 hover:bg-slate-100 text-xs font-bold transition-all shadow-md"
            >
              <BookOpen className="w-4 h-4 text-indigo-700" />
              <span>Gerar Novo eBook com IA</span>
            </button>

            <button
              onClick={() => onNavigate('automation')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 text-slate-100 border border-slate-700/80 text-xs font-semibold transition-all"
            >
              <Users className="w-4 h-4 text-sky-400" />
              <span>Ativar Engajamento de Leads</span>
            </button>

            <button
              onClick={() => onNavigate('tiledesk')}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 text-slate-100 border border-slate-700/80 text-xs font-semibold transition-all"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>Configurar WhatsApp Tiledesk</span>
            </button>
          </div>
        </div>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total eBooks */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">eBooks Criados</span>
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">
            {stats?.totalEbooks || 0}
          </div>
          <p className="text-[10px] text-sky-400 mt-2 font-medium">
            Prontos para download em PDF
          </p>
        </div>

        {/* Total Leads */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Leads Capturados</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">
            {stats?.totalLeads || 0}
          </div>
          <p className="text-[10px] text-emerald-400 mt-2 font-medium">
            +18% este mês via redes sociais
          </p>
        </div>

        {/* Hot Leads */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Leads Quentes 🔥</span>
            <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-orange-400">
            {stats?.hotLeads || 0}
          </div>
          <p className="text-[10px] text-orange-400 mt-2 font-medium">
            Prontos para disparo no WhatsApp
          </p>
        </div>

        {/* Conversion Rate & Revenue */}
        <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700 text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Estimativa de Vendas</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            R$ {(stats?.revenueTotal || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[10px] text-emerald-400 mt-2 font-medium">
            Taxa de conversão: {stats?.conversionRate || 0}%
          </p>
        </div>

      </div>

      {/* D3 CONVERSION & CHATBOT CORRELATION REPORT PANEL */}
      <ConversionReportPanel />

      {/* TWO COLUMN CONTENT: Recent eBooks & Social Channel Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Recent eBooks */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">eBooks Recentes Gerados por IA</h2>
              <p className="text-xs text-slate-400">Prontos para download ou distribuição nos funis de vendas</p>
            </div>
            <button
              onClick={() => onNavigate('ebooks')}
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center space-x-1"
            >
              <span>Ver Todos</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {ebooks.slice(0, 3).map((ebk) => (
              <div
                key={ebk.id}
                className="bg-[#1e293b] rounded-xl border border-slate-700 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors hover:border-slate-600"
              >
                <div className="flex items-start space-x-3.5">
                  <div
                    className="w-12 h-16 rounded-lg flex-shrink-0 flex flex-col justify-between p-1.5 text-[8px] font-bold text-white shadow-md text-center border border-slate-700/50"
                    style={{ backgroundColor: ebk.coverColorHex || '#0f172a' }}
                  >
                    <span className="opacity-80">PDF</span>
                    <span className="line-clamp-2 uppercase leading-tight font-extrabold">
                      {ebk.title}
                    </span>
                    <span className="text-[7px] text-sky-300 font-mono">IA</span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-100">{ebk.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-1 mb-1.5">{ebk.subtitle}</p>
                    
                    <div className="flex flex-wrap items-center gap-2 text-[10px]">
                      <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 font-bold uppercase">
                        {ebk.niche}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400">{ebk.chaptersCount} Capítulos</span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400">Autor: {ebk.author}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={() => downloadEbookPDF(ebk)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Social Channels & Lead Breakdown */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Canais de Captura</h2>
            <button
              onClick={() => onNavigate('automation')}
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center space-x-1"
            >
              <span>Gerenciar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-[#1e293b] rounded-xl border border-slate-700 p-5 space-y-3">
            
            {/* Instagram */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-700/60">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/20">
                  <Instagram className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200">Instagram Bot</p>
                  <p className="text-[10px] text-slate-400">Hashtags e Directs</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-white">
                  {stats?.networkBreakdown.instagram || 0}
                </p>
                <p className="text-[10px] text-emerald-400 font-bold uppercase">Ativo</p>
              </div>
            </div>

            {/* TikTok */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-700/60">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200">TikTok Interativo</p>
                  <p className="text-[10px] text-slate-400">Comentários e Vídeos</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-white">
                  {stats?.networkBreakdown.tiktok || 0}
                </p>
                <p className="text-[10px] text-emerald-400 font-bold uppercase">Ativo</p>
              </div>
            </div>

            {/* Facebook */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/40 border border-slate-700/60">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <Facebook className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200">Facebook Grupos</p>
                  <p className="text-[10px] text-slate-400">Postagens e Tópicos</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-white">
                  {stats?.networkBreakdown.facebook || 0}
                </p>
                <p className="text-[10px] text-emerald-400 font-bold uppercase">Ativo</p>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* RECENT LEADS TABLE / FEED */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Últimos Leads Capturados</h2>
            <p className="text-xs text-slate-400">Interações ativas preparadas para conversão no WhatsApp</p>
          </div>
          <button
            onClick={() => onNavigate('leads')}
            className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center space-x-1"
          >
            <span>Ver Todos os Leads</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-[#1e293b] rounded-2xl border border-slate-700 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[10px] text-slate-500 uppercase border-b border-slate-700/50 bg-slate-800/30 font-bold">
                <tr>
                  <th className="px-4 py-3">Lead / Usuário</th>
                  <th className="px-4 py-3">Rede Social</th>
                  <th className="px-4 py-3">Nicho</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Engajamento</th>
                  <th className="px-4 py-3">Tiledesk / WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50">
                {leads.slice(0, 5).map((ld) => (
                  <tr key={ld.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-100">{ld.name}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{ld.handle}</p>
                    </td>
                    <td className="px-4 py-3 capitalize font-semibold">
                      {ld.network === 'instagram' && (
                        <span className="inline-flex items-center gap-1 text-pink-400">
                          <Instagram className="w-3.5 h-3.5" /> Instagram
                        </span>
                      )}
                      {ld.network === 'tiktok' && (
                        <span className="inline-flex items-center gap-1 text-cyan-400">
                          <Video className="w-3.5 h-3.5" /> TikTok
                        </span>
                      )}
                      {ld.network === 'facebook' && (
                        <span className="inline-flex items-center gap-1 text-blue-400">
                          <Facebook className="w-3.5 h-3.5" /> Facebook
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{ld.niche}</td>
                    <td className="px-4 py-3">
                      {ld.status === 'quente' && (
                        <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                          🔥 Quente
                        </span>
                      )}
                      {ld.status === 'morno' && (
                        <span className="bg-sky-500/20 text-sky-400 border border-sky-500/30 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                          💧 Morno
                        </span>
                      )}
                      {ld.status === 'frio' && (
                        <span className="bg-slate-500/20 text-slate-400 border border-slate-500/30 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                          ❄️ Frio
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate">
                      {ld.engagementType}
                    </td>
                    <td className="px-4 py-3">
                      {ld.tiledeskSent ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[10px] uppercase bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded">
                          <CheckCircle2 className="w-3 h-3" /> Enviado
                        </span>
                      ) : (
                        <button
                          onClick={() => onSendToTiledesk(ld.id)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-bold text-[10px] transition-all shadow-sm"
                        >
                          <Send className="w-3 h-3" />
                          <span>Enviar WhatsApp</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
};
