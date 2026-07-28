import React, { useState } from 'react';
import { Lead, LeadStatus, SocialNetwork } from '../types';
import { api } from '../services/api';
import {
  Users,
  Search,
  Filter,
  Plus,
  Send,
  Trash2,
  CheckCircle2,
  Download,
  Flame,
  Instagram,
  Video,
  Facebook,
  Phone,
  Mail,
  X,
  Sparkles,
  BrainCircuit,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Wand2,
  RefreshCw,
  Lightbulb,
  Zap,
} from 'lucide-react';

interface LeadsManagerViewProps {
  leads: Lead[];
  onLeadsUpdated: () => void;
}

export const LeadsManagerView: React.FC<LeadsManagerViewProps> = ({
  leads,
  onLeadsUpdated,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  const [networkFilter, setNetworkFilter] = useState<string>('todos');
  const [sortBy, setSortBy] = useState<'score' | 'recent' | 'name'>('score');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [enrichingId, setEnrichingId] = useState<string | null>(null);
  const [isEnrichingAll, setIsEnrichingAll] = useState(false);
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);

  // KPI Metrics
  const totalLeads = leads.length;
  const highPriorityLeads = leads.filter(l => (l.aiScore || 80) >= 80).length;
  const avgScore = totalLeads > 0 ? Math.round(leads.reduce((acc, l) => acc + (l.aiScore || 80), 0) / totalLeads) : 0;
  const whatsappSent = leads.filter(l => l.tiledeskSent).length;
  
  // New Lead Form
  const [newLead, setNewLead] = useState({
    name: '',
    handle: '',
    network: 'instagram' as SocialNetwork,
    status: 'morno' as LeadStatus,
    niche: 'Saúde & Esporte',
    phone: '',
    email: '',
    notes: '',
  });

  const filteredLeads = leads
    .filter((ld) => {
      const matchesSearch =
        ld.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ld.handle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ld.niche.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ld.aiInterestSummary && ld.aiInterestSummary.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === 'todos' || ld.status === statusFilter;
      const matchesNetwork = networkFilter === 'todos' || ld.network === networkFilter;

      return matchesSearch && matchesStatus && matchesNetwork;
    })
    .sort((a, b) => {
      if (sortBy === 'score') {
        return (b.aiScore || 80) - (a.aiScore || 80);
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const handleStatusChange = async (id: string, currentStatus: LeadStatus) => {
    const nextMap: Record<LeadStatus, LeadStatus> = {
      quente: 'morno',
      morno: 'frio',
      frio: 'quente',
    };
    const nextStatus = nextMap[currentStatus];

    try {
      await api.updateLeadStatus(id, nextStatus);
      onLeadsUpdated();
    } catch (err: any) {
      alert(err.message || 'Erro ao alterar status.');
    }
  };

  const handleEnrichLead = async (id: string) => {
    setEnrichingId(id);
    try {
      await api.enrichLead(id);
      onLeadsUpdated();
    } catch (err: any) {
      alert(err.message || 'Erro ao enriquecer lead com Gemini AI.');
    } finally {
      setEnrichingId(null);
    }
  };

  const handleEnrichAllLeads = async () => {
    setIsEnrichingAll(true);
    try {
      const res = await api.enrichAllLeads();
      alert(`🎉 Gemini AI analisou e enriqueceu ${res.count} leads da base com sucesso!`);
      onLeadsUpdated();
    } catch (err: any) {
      alert(err.message || 'Erro ao enriquecer base de leads.');
    } finally {
      setIsEnrichingAll(false);
    }
  };

  const handleSendTiledesk = async (id: string) => {
    try {
      await api.sendLeadToTiledesk(id);
      onLeadsUpdated();
    } catch (err: any) {
      alert(err.message || 'Erro ao enviar ao Tiledesk.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente remover este lead da base?')) return;
    try {
      await api.deleteLead(id);
      onLeadsUpdated();
    } catch (err: any) {
      alert(err.message || 'Erro ao deletar lead.');
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.name.trim()) return;

    try {
      await api.createLead(newLead);
      setIsAddModalOpen(false);
      setNewLead({
        name: '',
        handle: '',
        network: 'instagram',
        status: 'morno',
        niche: 'Saúde & Esporte',
        phone: '',
        email: '',
        notes: '',
      });
      onLeadsUpdated();
    } catch (err: any) {
      alert(err.message || 'Erro ao criar lead.');
    }
  };

  const handleExportCSV = () => {
    const headers = 'ID,Nome,Handle,Rede,Status,Nicho,Telefone,Email,ResumoInteresseAI,OfertaSugeridaAI,ScoreAI,AcaoSugeridaAI,EnviadoTiledesk,DataCriacao\n';
    const rows = filteredLeads
      .map(
        (l) =>
          `"${l.id}","${l.name}","${l.handle}","${l.network}","${l.status}","${l.niche}","${l.phone || ''}","${l.email || ''}","${(l.aiInterestSummary || '').replace(/"/g, '""')}","${(l.aiSuggestedOffer || '').replace(/"/g, '""')}","${l.aiScore || 0}","${(l.aiNextAction || '').replace(/"/g, '""')}","${l.tiledeskSent}","${l.createdAt}"`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads_facilitlying_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-700/50 pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold mb-2">
            <Users className="w-3.5 h-3.5 text-sky-400" />
            <span>Gestão de Contatos & CRM Inteligente</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Base de Leads Capturados ({filteredLeads.length})
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Enriquecimento automático com Gemini AI: analise intenções, resumo de interesse, oferta ideal e acione o WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleEnrichAllLeads}
            disabled={isEnrichingAll || leads.length === 0}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs font-bold transition-all shadow-md disabled:opacity-50 cursor-pointer"
            title="Usar IA do Gemini para analisar e resumir o interesse de todos os leads em lote"
          >
            <Sparkles className={`w-4 h-4 text-amber-300 ${isEnrichingAll ? 'animate-spin' : ''}`} />
            <span>{isEnrichingAll ? 'Analisando c/ Gemini...' : 'Enriquecer Todos (Gemini AI)'}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Lead</span>
          </button>
        </div>
      </div>

      {/* KPI METRICS SUMMARY */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#1e293b] border border-slate-700 p-3.5 rounded-xl shadow-md">
          <div className="text-[11px] font-bold text-slate-400">Total de Leads</div>
          <div className="text-xl font-extrabold text-white mt-1">{totalLeads}</div>
        </div>
        <div className="bg-[#1e293b] border border-emerald-500/30 p-3.5 rounded-xl shadow-md">
          <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-300" /> Alta Prioridade (≥ 80)
          </div>
          <div className="text-xl font-extrabold text-emerald-300 mt-1">{highPriorityLeads}</div>
        </div>
        <div className="bg-[#1e293b] border border-sky-500/30 p-3.5 rounded-xl shadow-md">
          <div className="text-[11px] font-bold text-sky-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Média Lead Score
          </div>
          <div className="text-xl font-extrabold text-sky-300 mt-1">{avgScore}/100</div>
        </div>
        <div className="bg-[#1e293b] border border-purple-500/30 p-3.5 rounded-xl shadow-md">
          <div className="text-[11px] font-bold text-purple-400 flex items-center gap-1">
            <Send className="w-3.5 h-3.5 text-purple-300" /> WhatsApp Disparado
          </div>
          <div className="text-xl font-extrabold text-purple-300 mt-1">{whatsappSent}</div>
        </div>
      </div>

      {/* SEARCH AND FILTERS TOOLBAR */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        
        {/* Search */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            placeholder="Buscar por nome, handle, nicho..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3.5 py-2 pl-9 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>

        {/* Filter Pills & Sort */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          
          <div className="flex items-center space-x-1 text-xs">
            <span className="text-slate-400 font-semibold mr-1">Ordenar por:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-800 border border-slate-700 text-sky-300 font-bold px-2.5 py-1 rounded-lg text-xs focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="score">🎯 Lead Score (Maior Primeiro)</option>
              <option value="recent">⏱️ Mais Recentes</option>
              <option value="name">🔤 Nome Alfabético</option>
            </select>
          </div>

          <div className="flex items-center space-x-1 text-xs">
            <span className="text-slate-400 font-semibold mr-1">Qualificação:</span>
            {['todos', 'quente', 'morno', 'frio'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                  statusFilter === st
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-slate-800/50 border border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {st === 'quente' ? '🔥 Quente' : st === 'morno' ? '💧 Morno' : st === 'frio' ? '❄️ Frio' : 'Todos'}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-1 text-xs">
            <span className="text-slate-400 font-semibold mr-1">Rede:</span>
            {['todos', 'instagram', 'tiktok', 'facebook'].map((net) => (
              <button
                key={net}
                onClick={() => setNetworkFilter(net)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                  networkFilter === net
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-slate-800/50 border border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {net}
              </button>
            ))}
          </div>

        </div>

      </div>

      {/* LEADS TABLE */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-700">
              <tr>
                <th className="px-4 py-3.5">Nome / Handle</th>
                <th className="px-4 py-3.5">Rede</th>
                <th className="px-4 py-3.5">Qualificação</th>
                <th className="px-4 py-3.5">Lead Score (IA)</th>
                <th className="px-4 py-3.5">Inteligência de Interesse (Gemini AI)</th>
                <th className="px-4 py-3.5">WhatsApp / Contato</th>
                <th className="px-4 py-3.5">Tiledesk</th>
                <th className="px-4 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60">
              {filteredLeads.map((ld) => {
                const isExpanded = expandedLeadId === ld.id;
                const isEnriching = enrichingId === ld.id;

                return (
                  <React.Fragment key={ld.id}>
                    <tr className={`hover:bg-slate-800/30 transition-colors ${isExpanded ? 'bg-slate-800/40' : ''}`}>
                      
                      {/* Name & Handle */}
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center space-x-1.5">
                          <p className="font-bold text-slate-100">{ld.name}</p>
                          {ld.aiEnrichedAt && (
                            <span className="p-0.5 rounded bg-sky-500/20 text-sky-300" title="Perfil Enriquecido com IA">
                              <Sparkles className="w-3 h-3 text-amber-300" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">{ld.handle}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{ld.niche}</p>
                      </td>

                      {/* Network */}
                      <td className="px-4 py-3.5 align-top capitalize font-semibold">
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

                      {/* Status Toggle Button */}
                      <td className="px-4 py-3.5 align-top">
                        <button
                          onClick={() => handleStatusChange(ld.id, ld.status)}
                          title="Clique para alternar o nível de qualificação"
                          className="cursor-pointer transition-transform active:scale-95"
                        >
                          {ld.status === 'quente' && (
                            <span className="px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 font-bold text-[10px] inline-flex items-center gap-1">
                              🔥 Quente
                            </span>
                          )}
                          {ld.status === 'morno' && (
                            <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 font-bold text-[10px] inline-flex items-center gap-1">
                              💧 Morno
                            </span>
                          )}
                          {ld.status === 'frio' && (
                            <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-bold text-[10px] inline-flex items-center gap-1">
                              ❄️ Frio
                            </span>
                          )}
                        </button>
                      </td>

                      {/* Lead Score (IA) */}
                      <td className="px-4 py-3.5 align-top">
                        {(() => {
                          const score = ld.aiScore || 80;
                          const colorClass =
                            score >= 80
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : score >= 50
                              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/40';
                          return (
                            <div className="space-y-1">
                              <span className={`px-2.5 py-1 rounded-lg border font-bold text-xs inline-flex items-center gap-1 ${colorClass}`}>
                                <Zap className="w-3 h-3 text-amber-300" />
                                {score}/100
                              </span>
                              <p className="text-[10px] text-slate-400 font-semibold">
                                {score >= 80 ? 'Alta Prioridade' : score >= 50 ? 'Média Prioridade' : 'Baixa Prioridade'}
                              </p>
                            </div>
                          );
                        })()}
                      </td>

                      {/* Gemini AI Interest Summary Snippet */}
                      <td className="px-4 py-3.5 align-top max-w-xs">
                        {ld.aiInterestSummary ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold inline-flex items-center gap-1">
                                <Zap className="w-2.5 h-2.5 text-amber-400" />
                                Score: {ld.aiScore || 80}/100
                              </span>
                              <button
                                onClick={() => setExpandedLeadId(isExpanded ? null : ld.id)}
                                className="text-[10px] text-sky-400 hover:underline font-semibold flex items-center gap-0.5"
                              >
                                {isExpanded ? 'Ocultar Detalhes' : 'Ver Análise Completa'}
                                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              </button>
                            </div>

                            <p className="text-[11px] text-slate-200 line-clamp-2 leading-relaxed">
                              {ld.aiInterestSummary}
                            </p>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-500 italic">Análise pendente</span>
                            <button
                              onClick={() => handleEnrichLead(ld.id)}
                              disabled={isEnriching}
                              className="px-2 py-0.5 rounded bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-[10px] font-bold inline-flex items-center gap-1 transition-all"
                            >
                              <Sparkles className={`w-3 h-3 text-amber-300 ${isEnriching ? 'animate-spin' : ''}`} />
                              <span>Enriquecer c/ IA</span>
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Phone / Contact */}
                      <td className="px-4 py-3.5 align-top text-slate-300 font-mono text-[11px]">
                        {ld.phone ? (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-emerald-400" />
                            {ld.phone}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic">Não informado</span>
                        )}
                      </td>

                      {/* Tiledesk Status */}
                      <td className="px-4 py-3.5 align-top">
                        {ld.tiledeskSent ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Disparado
                          </span>
                        ) : (
                          <button
                            onClick={() => handleSendTiledesk(ld.id)}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-semibold text-[10px] transition-all"
                          >
                            <Send className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </button>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 align-top text-right">
                        <div className="flex items-center justify-end space-x-1">
                          <button
                            onClick={() => handleEnrichLead(ld.id)}
                            disabled={isEnriching}
                            className="p-1.5 text-amber-400 hover:text-amber-300 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Re-analisar com Gemini AI"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isEnriching ? 'animate-spin' : ''}`} />
                          </button>

                          <button
                            onClick={() => setExpandedLeadId(isExpanded ? null : ld.id)}
                            className="p-1.5 text-slate-400 hover:text-sky-300 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Expandir/Ocultar análise do Gemini"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>

                          <button
                            onClick={() => handleDelete(ld.id)}
                            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Excluir Lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>

                    {/* EXPANDED GEMINI AI ANALYSIS DRAWER ROW */}
                    {isExpanded && (
                      <tr className="bg-slate-900/80 border-b border-slate-700/80">
                        <td colSpan={8} className="px-6 py-4">
                          <div className="bg-[#0f172a] border border-sky-500/30 rounded-xl p-4 space-y-3.5 text-xs shadow-inner relative">
                            
                            {/* Drawer Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                              <div className="flex items-center space-x-2">
                                <BrainCircuit className="w-4 h-4 text-sky-400" />
                                <span className="font-bold text-white text-sm">
                                  Análise Enriquecida com Gemini AI • {ld.name}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px] border border-emerald-500/30">
                                  Intenção {ld.aiScore || 80}%
                                </span>
                              </div>

                              <button
                                onClick={() => handleEnrichLead(ld.id)}
                                disabled={isEnriching}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-600/30 hover:bg-sky-600/50 text-sky-200 border border-sky-500/40 text-[11px] font-bold transition-all self-start sm:self-auto cursor-pointer"
                              >
                                <Sparkles className={`w-3.5 h-3.5 text-amber-300 ${isEnriching ? 'animate-spin' : ''}`} />
                                <span>{isEnriching ? 'Re-analisando...' : 'Re-Analisar com IA'}</span>
                              </button>
                            </div>

                            {/* Score Bar */}
                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                                <span>Pontuação de Engajamento e Receptividade:</span>
                                <span className="text-sky-400 font-bold">{ld.aiScore || 80}/100</span>
                              </div>
                              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
                                  style={{ width: `${ld.aiScore || 80}%` }}
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                              
                              {/* Customer Interest Summary */}
                              <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 space-y-1">
                                <div className="flex items-center gap-1.5 font-bold text-sky-300 text-[11px]">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                                  <span>Resumo do Interesse do Cliente:</span>
                                </div>
                                <p className="text-slate-200 leading-relaxed text-[11px]">
                                  {ld.aiInterestSummary || 'Aguardando enriquecimento...'}
                                </p>
                              </div>

                              {/* Recommended Offer & Pitch */}
                              <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 space-y-1">
                                <div className="flex items-center gap-1.5 font-bold text-amber-300 text-[11px]">
                                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Oferta & Gancho Recomendado:</span>
                                </div>
                                <p className="text-slate-200 leading-relaxed text-[11px]">
                                  {ld.aiSuggestedOffer || 'Treinamento ou eBook no tema de ' + ld.niche}
                                </p>
                              </div>

                            </div>

                            {/* Seller Next Step Action */}
                            <div className="bg-sky-950/40 border border-sky-800/40 rounded-lg p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                              <div className="flex items-start gap-2">
                                <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                <div>
                                  <p className="font-bold text-sky-200 text-[11px]">Próximo Passo Recomendado para Vendas:</p>
                                  <p className="text-slate-300 text-[11px] mt-0.5">{ld.aiNextAction || 'Entrar em contato via WhatsApp'}</p>
                                </div>
                              </div>

                              {!ld.tiledeskSent && (
                                <button
                                  onClick={() => handleSendTiledesk(ld.id)}
                                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition-all shrink-0"
                                >
                                  <Send className="w-3.5 h-3.5" />
                                  <span>Enviar no WhatsApp</span>
                                </button>
                              )}
                            </div>

                            {/* Captured Metadata */}
                            <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
                              <span>
                                Interação Original: <strong className="text-slate-300">{ld.engagementType}</strong> ({ld.interactionCount}x)
                              </span>
                              {ld.aiEnrichedAt && (
                                <span>Analysado por Gemini AI em: {new Date(ld.aiEnrichedAt).toLocaleString('pt-BR')}</span>
                              )}
                            </div>

                          </div>
                        </td>
                      </tr>
                    )}

                  </React.Fragment>
                );
              })}

              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500 text-xs">
                    Nenhum lead encontrado com os filtros selecionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD LEAD MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1e293b] border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            
            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <h3 className="text-base font-bold text-white">Cadastrar Novo Lead Manual</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Nome do Lead *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: João Ferreira"
                  value={newLead.name}
                  onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Handle / Perfil</label>
                <input
                  type="text"
                  placeholder="@joao.ferreira"
                  value={newLead.handle}
                  onChange={(e) => setNewLead({ ...newLead, handle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Rede Social</label>
                  <select
                    value={newLead.network}
                    onChange={(e) => setNewLead({ ...newLead, network: e.target.value as SocialNetwork })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="instagram" className="bg-slate-900">Instagram</option>
                    <option value="tiktok" className="bg-slate-900">TikTok</option>
                    <option value="facebook" className="bg-slate-900">Facebook</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Qualificação</label>
                  <select
                    value={newLead.status}
                    onChange={(e) => setNewLead({ ...newLead, status: e.target.value as LeadStatus })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="quente" className="bg-slate-900">🔥 Quente</option>
                    <option value="morno" className="bg-slate-900">💧 Morno</option>
                    <option value="frio" className="bg-slate-900">❄️ Frio</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Telefone / WhatsApp</label>
                <input
                  type="text"
                  placeholder="+55 11 99999-8888"
                  value={newLead.phone}
                  onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Nicho</label>
                <input
                  type="text"
                  placeholder="Ex: Saúde & Esporte"
                  value={newLead.niche}
                  onChange={(e) => setNewLead({ ...newLead, niche: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-700 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-sky-600 text-white font-bold hover:bg-sky-500"
                >
                  Salvar Lead
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
