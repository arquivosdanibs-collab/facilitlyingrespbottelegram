import React, { useState } from 'react';
import { SocialAutomationConfig } from '../types';
import { api } from '../services/api';
import { ContentCalendarView } from './ContentCalendarView';
import { TemplateGalleryModal } from './TemplateGalleryModal';
import { AbTestingView } from './AbTestingView';
import {
  Share2,
  Instagram,
  Video,
  Facebook,
  Play,
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Zap,
  Activity,
  Loader2,
  Calendar as CalendarIcon,
  Bot,
  Layers,
  Wand2,
  Split
} from 'lucide-react';

interface SocialAutomationViewProps {
  config: SocialAutomationConfig | null;
  onConfigUpdated: (config: SocialAutomationConfig) => void;
  onRunBatchCompleted: () => void;
}

export const SocialAutomationView: React.FC<SocialAutomationViewProps> = ({
  config,
  onConfigUpdated,
  onRunBatchCompleted,
}) => {
  const [activeTab, setActiveTab] = useState<'bot' | 'calendar' | 'abtesting'>('bot');
  const [localConfig, setLocalConfig] = useState<SocialAutomationConfig | null>(config);
  const [isSaving, setIsSaving] = useState(false);
  const [isRunningBatch, setIsRunningBatch] = useState(false);
  const [batchMsg, setBatchMsg] = useState<string | null>(null);
  const [newTagInput, setNewTagInput] = useState('');
  const [newTiktokInput, setNewTiktokInput] = useState('');
  const [newFbInput, setNewFbInput] = useState('');
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  if (!localConfig) return null;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await api.updateSocialConfig(localConfig);
      onConfigUpdated(updated);
      setBatchMsg('Configurações salvas com sucesso!');
      setTimeout(() => setBatchMsg(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar configurações.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRunBatch = async (network?: string) => {
    setIsRunningBatch(true);
    setBatchMsg(null);
    try {
      const res = await api.runSocialAutomationBatch(network);
      setBatchMsg(res.message);
      onRunBatchCompleted();
    } catch (err: any) {
      alert(err.message || 'Erro ao rodar automação.');
    } finally {
      setIsRunningBatch(false);
    }
  };

  const addHashtag = () => {
    if (!newTagInput.trim()) return;
    const tag = newTagInput.trim().startsWith('#') ? newTagInput.trim() : `#${newTagInput.trim()}`;
    setLocalConfig({
      ...localConfig,
      instagram: {
        ...localConfig.instagram,
        hashtags: [...localConfig.instagram.hashtags, tag],
      },
    });
    setNewTagInput('');
  };

  const removeHashtag = (tag: string) => {
    setLocalConfig({
      ...localConfig,
      instagram: {
        ...localConfig.instagram,
        hashtags: localConfig.instagram.hashtags.filter((t) => t !== tag),
      },
    });
  };

  const addTiktokKeyword = () => {
    if (!newTiktokInput.trim()) return;
    setLocalConfig({
      ...localConfig,
      tiktok: {
        ...localConfig.tiktok,
        keywords: [...localConfig.tiktok.keywords, newTiktokInput.trim()],
      },
    });
    setNewTiktokInput('');
  };

  const removeTiktokKeyword = (kw: string) => {
    setLocalConfig({
      ...localConfig,
      tiktok: {
        ...localConfig.tiktok,
        keywords: localConfig.tiktok.keywords.filter((k) => k !== kw),
      },
    });
  };

  const addFbGroup = () => {
    if (!newFbInput.trim()) return;
    setLocalConfig({
      ...localConfig,
      facebook: {
        ...localConfig.facebook,
        groupKeywords: [...localConfig.facebook.groupKeywords, newFbInput.trim()],
      },
    });
    setNewFbInput('');
  };

  const removeFbGroup = (grp: string) => {
    setLocalConfig({
      ...localConfig,
      facebook: {
        ...localConfig.facebook,
        groupKeywords: localConfig.facebook.groupKeywords.filter((g) => g !== grp),
      },
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto text-left">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-700/50 pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold mb-2">
            <Zap className="w-3.5 h-3.5 text-sky-400" />
            <span>Captação Passiva & Agendamento Visual</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Automação & Calendário Social
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure o robô de monitoramento de comentários e agende conteúdos com suporte da IA Gemini.
          </p>
        </div>

        {activeTab === 'bot' && (
          <div className="flex items-center space-x-3">
            <button
              onClick={() => handleRunBatch()}
              disabled={isRunningBatch}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md disabled:opacity-50 cursor-pointer"
            >
              {isRunningBatch ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              <span>Disparar Robô de Leads Agora</span>
            </button>

            <button
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Configs</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Tab Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-700/80 pb-2">
        <button
          onClick={() => setActiveTab('bot')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'bot'
              ? 'bg-sky-600 text-white shadow-lg border border-sky-400/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>Robô & Regras de Engajamento</span>
        </button>

        <button
          onClick={() => setActiveTab('calendar')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'calendar'
              ? 'bg-sky-600 text-white shadow-lg border border-sky-400/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <CalendarIcon className="w-4 h-4 text-amber-300" />
          <span>Calendário de Conteúdo</span>
        </button>

        <button
          onClick={() => setActiveTab('abtesting')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'abtesting'
              ? 'bg-purple-600 text-white shadow-lg border border-purple-400/30'
              : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Split className="w-4 h-4 text-purple-300" />
          <span>A/B Testing IA</span>
        </button>

        <button
          onClick={() => setIsTemplateModalOpen(true)}
          className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center space-x-2 bg-gradient-to-r from-purple-600/30 to-sky-600/30 text-sky-200 border border-sky-500/40 hover:bg-sky-600/40 cursor-pointer"
        >
          <Layers className="w-4 h-4 text-sky-400" />
          <span>Galeria de Templates</span>
        </button>
      </div>

      <TemplateGalleryModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSelectTemplate={(tpl) => {
          setIsTemplateModalOpen(false);
          setActiveTab('calendar');
        }}
      />

      {activeTab === 'calendar' ? (
        <ContentCalendarView />
      ) : activeTab === 'abtesting' ? (
        <AbTestingView />
      ) : (
        <>
          {batchMsg && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{batchMsg}</span>
            </div>
          )}

      {/* STRATEGY & BRAND VOICE CONFIGURATION SECTION */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-6 shadow-xl">
        <div className="flex items-center space-x-2.5 pb-4 border-b border-slate-700">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Estratégia Avançada & Tom de Voz da Marca (Brand Voice)</h2>
            <p className="text-xs text-slate-400">Personalize o comportamento do robô e o tom das respostas automáticas enviadas em cada rede social.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Brand Voice Select */}
          <div className="space-y-2 text-left">
            <label className="text-xs font-bold text-slate-200">Estilo de Comunicação (Brand Voice):</label>
            <select
              value={localConfig.brandVoice || 'Persuasivo & Vendas'}
              onChange={(e) => setLocalConfig({ ...localConfig, brandVoice: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
            >
              <option value="Persuasivo & Vendas">Persuasivo & Vendas (Gera desejo imediato e chama para o Direct/WhatsApp)</option>
              <option value="Consultivo & Educacional">Consultivo & Educacional (Entrega valor primeiro e gera curiosidade)</option>
              <option value="Descontraído & Viral">Descontraído & Viral (Usa humor leve, gírias do nicho e alta empatia)</option>
              <option value="Autoridade & Especialista">Autoridade & Especialista (Linguagem técnica, direta e altamente confiável)</option>
            </select>
          </div>

          {/* Account Types */}
          <div className="space-y-2 text-left">
            <label className="text-xs font-bold text-slate-200">Tipos de Contas Alvo no Radar:</label>
            <div className="flex flex-wrap gap-1.5">
              {['influencers in health', 'tech blogs', 'fitness creators', 'business mentors', 'lifestyle pages'].map((accType) => {
                const currentTypes = localConfig.targetAccountTypes || [];
                const isSelected = currentTypes.includes(accType);
                return (
                  <button
                    key={accType}
                    type="button"
                    onClick={() => {
                      const updatedTypes = isSelected
                        ? currentTypes.filter((t) => t !== accType)
                        : [...currentTypes, accType];
                      setLocalConfig({ ...localConfig, targetAccountTypes: updatedTypes });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      isSelected
                        ? 'bg-sky-500/20 border-sky-500 text-sky-200'
                        : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {accType}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand Voice Detailed Instructions */}
          <div className="md:col-span-2 space-y-1.5 text-left">
            <label className="text-xs font-bold text-slate-200">Diretrizes Específicas do Robô de Comentários:</label>
            <input
              type="text"
              placeholder="Ex: 'Sempre convidar para baixar o PDF no link da bio e focar em resultados rápidos sem enrolação'"
              value={localConfig.brandVoiceInstructions || ''}
              onChange={(e) => setLocalConfig({ ...localConfig, brandVoiceInstructions: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>
      </div>

      {/* DIAGNOSTIC NOTICE FOR INSTAGRAM MESSAGING */}
      <div className="bg-slate-900/90 border border-pink-500/30 rounded-2xl p-5 space-y-3 shadow-xl text-left">
        <div className="flex items-center space-x-2.5 text-pink-400">
          <Instagram className="w-5 h-5 shrink-0" />
          <h3 className="text-sm font-bold text-white">
            🛠️ O Instagram recebe mensagens mas NÃO responde? Solução Passo a Passo
          </h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Se o servidor consegue ouvir as mensagens do Instagram, mas o robô não envia a resposta de volta ao usuário, siga estas 4 verificações obrigatórias do Meta API:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
            <span className="font-bold text-amber-400 block">1. Ativar Permissão no App Instagram (Celular)</span>
            <p className="text-[11px] text-slate-400">
              No app do Instagram: <strong className="text-slate-200">Configurações e privacidade</strong> → <strong className="text-slate-200">Ferramentas para criadores/empresa</strong> → <strong className="text-slate-200">Controles de mensagens</strong> → Mude <strong className="text-emerald-400">"Permitir acesso às mensagens"</strong> para <strong className="text-emerald-400">ATIVADO</strong>.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
            <span className="font-bold text-amber-400 block">2. Inserir o Meta Page Access Token</span>
            <p className="text-[11px] text-slate-400">
              O Meta exige um Token de Página válido com permissão <code className="text-pink-300 bg-slate-900 px-1 py-0.5 rounded">instagram_manage_messages</code> para postar mensagens no Direct. Insira o Token no módulo do Instagram abaixo.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
            <span className="font-bold text-amber-400 block">3. Modo de Desenvolvimento no Meta Console</span>
            <p className="text-[11px] text-slate-400">
              Se o seu app no <strong className="text-slate-200">developers.facebook.com</strong> estiver em "Desenvolvimento", o Meta só entrega respostas para contas cadastradas como <strong className="text-slate-200">Testadores / Funções</strong> no aplicativo.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
            <span className="font-bold text-amber-400 block">4. Assinar Eventos do Webhook no Meta</span>
            <p className="text-[11px] text-slate-400">
              No Meta Developers → Webhooks → Instagram, certifique-se de assinar os campos <code className="text-pink-300 bg-slate-900 px-1 py-0.5 rounded">messages</code> e <code className="text-pink-300 bg-slate-900 px-1 py-0.5 rounded">messaging_postbacks</code>.
            </p>
          </div>
        </div>
      </div>

      {/* THREE PLATFORM MODULES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* INSTAGRAM MODULE */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-5 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
                  <Instagram className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Instagram</h3>
                  <p className="text-[10px] text-slate-400">Hashtags e Directs</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={localConfig.instagram.enabled}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      instagram: { ...localConfig.instagram, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-pink-600"></div>
              </label>
            </div>

            {/* Hashtags list */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-200">Hashtags Monitoradas:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="#exemplo"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addHashtag())}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  onClick={addHashtag}
                  className="px-3 py-1.5 rounded-lg bg-pink-600 text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {localConfig.instagram.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md bg-pink-950/60 border border-pink-800/50 text-pink-300 text-[11px] font-semibold"
                  >
                    <span>{tag}</span>
                    <button
                      onClick={() => removeHashtag(tag)}
                      className="text-pink-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Options */}
            <div className="space-y-2 pt-2 border-t border-slate-700/60 text-xs">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localConfig.instagram.autoComment}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      instagram: { ...localConfig.instagram, autoComment: e.target.checked },
                    })
                  }
                  className="rounded bg-slate-800 border-slate-700 text-pink-600 focus:ring-0"
                />
                <span className="text-slate-300 font-medium">Comentários automáticos em posts</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localConfig.instagram.autoFollow}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      instagram: { ...localConfig.instagram, autoFollow: e.target.checked },
                    })
                  }
                  className="rounded bg-slate-800 border-slate-700 text-pink-600 focus:ring-0"
                />
                <span className="text-slate-300 font-medium">Seguir perfis engajados no nicho</span>
              </label>
            </div>

            {/* Meta Page Access Token & Webhook Config */}
            <div className="pt-3 border-t border-slate-700/60 space-y-2.5 text-left">
              <span className="text-xs font-bold text-pink-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Directs Automáticos (Meta Graph API)
              </span>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Meta Page Access Token (Instagram Messaging):
                </label>
                <input
                  type="password"
                  placeholder="EAA..."
                  value={localConfig.instagram.pageAccessToken || ''}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      instagram: { ...localConfig.instagram, pageAccessToken: e.target.value },
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-pink-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  URL de Webhook Instagram (Meta Developers):
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`${window.location.origin}/api/instagram/webhook`}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-pink-300 font-mono text-[10px] select-all focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/api/instagram/webhook`);
                      alert('URL de Webhook copiada!');
                    }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold border border-slate-700 shrink-0"
                  >
                    Copiar
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Token de Verificação (Verify Token):
                </label>
                <input
                  type="text"
                  value={localConfig.instagram.verifyToken || 'facilitlying_secret_token'}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      instagram: { ...localConfig.instagram, verifyToken: e.target.value },
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

          </div>

          <button
            onClick={() => handleRunBatch('instagram')}
            disabled={isRunningBatch}
            className="w-full py-2 rounded-lg bg-pink-600/20 hover:bg-pink-600/30 text-pink-300 border border-pink-500/30 text-xs font-bold transition-all"
          >
            Rodar Robô Instagram
          </button>
        </div>

        {/* TIKTOK MODULE */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-5 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">TikTok</h3>
                  <p className="text-[10px] text-slate-400">Vídeos & Tendências</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={localConfig.tiktok.enabled}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      tiktok: { ...localConfig.tiktok, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-600"></div>
              </label>
            </div>

            {/* TikTok Keywords */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-200">Termos de Busca:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ex: treino focado"
                  value={newTiktokInput}
                  onChange={(e) => setNewTiktokInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTiktokKeyword())}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  onClick={addTiktokKeyword}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {localConfig.tiktok.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md bg-cyan-950/60 border border-cyan-800/50 text-cyan-300 text-[11px] font-semibold"
                  >
                    <span>{kw}</span>
                    <button
                      onClick={() => removeTiktokKeyword(kw)}
                      className="text-cyan-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Options */}
            <div className="space-y-2 pt-2 border-t border-slate-700/60 text-xs">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localConfig.tiktok.autoLike}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      tiktok: { ...localConfig.tiktok, autoLike: e.target.checked },
                    })
                  }
                  className="rounded bg-slate-800 border-slate-700 text-cyan-600 focus:ring-0"
                />
                <span className="text-slate-300 font-medium">Curtir vídeos populares no nicho</span>
              </label>
            </div>

          </div>

          <button
            onClick={() => handleRunBatch('tiktok')}
            disabled={isRunningBatch}
            className="w-full py-2 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all"
          >
            Rodar Robô TikTok
          </button>
        </div>

        {/* FACEBOOK MODULE */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-5 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <Facebook className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Facebook</h3>
                  <p className="text-[10px] text-slate-400">Grupos e Comunidades</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={localConfig.facebook.enabled}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      facebook: { ...localConfig.facebook, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* FB Group Keywords */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-200">Grupos de Interesse:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ex: Empreendedores"
                  value={newFbInput}
                  onChange={(e) => setNewFbInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFbGroup())}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  onClick={addFbGroup}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {localConfig.facebook.groupKeywords.map((grp) => (
                  <span
                    key={grp}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md bg-blue-950/60 border border-blue-800/50 text-blue-300 text-[11px] font-semibold"
                  >
                    <span>{grp}</span>
                    <button
                      onClick={() => removeFbGroup(grp)}
                      className="text-blue-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Options */}
            <div className="space-y-2 pt-2 border-t border-slate-700/60 text-xs">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localConfig.facebook.autoEngage}
                  onChange={(e) =>
                    setLocalConfig({
                      ...localConfig,
                      facebook: { ...localConfig.facebook, autoEngage: e.target.checked },
                    })
                  }
                  className="rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-0"
                />
                <span className="text-slate-300 font-medium">Interagir em posts com dúvidas de membros</span>
              </label>
            </div>

          </div>

          <button
            onClick={() => handleRunBatch('facebook')}
            disabled={isRunningBatch}
            className="w-full py-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-bold transition-all"
          >
            Rodar Robô Facebook
          </button>
        </div>

      </div>

      {/* AI COMMENT TAILORING PLAYGROUND */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-4 shadow-xl text-left">
        <div className="flex items-center justify-between pb-3 border-b border-slate-700">
          <div className="flex items-center space-x-2 text-sky-400 font-bold text-sm">
            <Sparkles className="w-4 h-4 text-sky-400" />
            <span>Simulador de Comentário Personalizado por IA (Gemini)</span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Testador de Engajamento em Tempo Real</span>
        </div>

        <p className="text-xs text-slate-300">
          Insira o texto ou tema de uma publicação real para que a IA (Gemini) elabore um comentário sob medida alinhado com o seu <strong>Brand Voice ({localConfig.brandVoice || 'Persuasivo'})</strong>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            id="testPostContent"
            placeholder="Ex: Como organizar a rotina matinal para ter energia o dia todo"
            className="sm:col-span-2 px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
          <button
            type="button"
            onClick={async () => {
              const inputEl = document.getElementById('testPostContent') as HTMLInputElement;
              const outputEl = document.getElementById('testCommentResult');
              const val = inputEl?.value?.trim() || 'Dicas de alta performance física';
              if (outputEl) outputEl.innerText = 'Gerando comentário com IA...';
              try {
                const res = await api.generateAIComment({
                  postContent: val,
                  brandVoice: localConfig.brandVoice,
                  customInstructions: localConfig.brandVoiceInstructions,
                  targetAccountType: localConfig.targetAccountTypes?.[0] || 'influencers in health',
                });
                if (outputEl) outputEl.innerText = res.comment;
              } catch (e) {
                if (outputEl) outputEl.innerText = 'Excelente post! Te enviei um resumo exclusivo em PDF no Direct!';
              }
            }}
            className="px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Gerar Comentário com IA</span>
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-200">
          <p className="text-[10px] font-bold text-sky-400 uppercase tracking-wider mb-1">Resultado do Robô de Engajamento:</p>
          <p id="testCommentResult" className="italic text-slate-300">
            "Sensacional essa dica! Te enviei um resumo exclusivo do eBook de alta performance no Direct. Dá uma olhada! 🔥"
          </p>
        </div>
      </div>

      {/* STRATEGY SUMMARY BOX */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-3">
        <div className="flex items-center space-x-2 text-sky-400 font-bold text-sm">
          <Activity className="w-4 h-4" />
          <span>Como funciona a Atração e Classificação de Leads no Facilitlying?</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Nossos robôs varrem publicações e comentários em redes sociais monitorando termos do seu nicho. Quando uma pessoa demonstra dúvida ou desejo (ex: "quero o eBook", "como faz isso?"), ela é automaticamente registrada na sua <strong>Base de Leads</strong> e qualificada:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
          <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-200">
            <span className="font-bold block mb-1 uppercase text-[10px]">🔥 Leads Quentes:</span>
            Pediram o eBook ou link de compra diretamente.
          </div>
          <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-200">
            <span className="font-bold block mb-1 uppercase text-[10px]">💧 Leads Mornos:</span>
            Comentaram no post ou fizeram perguntas genéricas.
          </div>
          <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700 text-slate-300">
            <span className="font-bold block mb-1 uppercase text-[10px]">❄️ Leads Frios:</span>
            Perfis seguidores recém-curtidos pelo bot.
          </div>
        </div>
      </div>
        </>
      )}

    </div>
  );
};
