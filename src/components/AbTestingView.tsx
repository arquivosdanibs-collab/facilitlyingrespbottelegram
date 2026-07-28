import React, { useState, useEffect } from 'react';
import { ABTest, SocialNetwork } from '../types';
import { api } from '../services/api';
import {
  Sparkles,
  Zap,
  Split,
  Trophy,
  BarChart3,
  CheckCircle2,
  Plus,
  Trash2,
  Loader2,
  Instagram,
  Video,
  Facebook,
  ArrowRight,
  TrendingUp,
  Target,
  Send,
  Eye,
  MousePointerClick,
  ShoppingBag
} from 'lucide-react';

export const AbTestingView: React.FC = () => {
  const [tests, setTests] = useState<ABTest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Modal / Creator State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [niche, setNiche] = useState('Saúde & Alta Performance');
  const [network, setNetwork] = useState<SocialNetwork>('instagram');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Draft generated variants
  const [variantA, setVariantA] = useState({ title: '', caption: '', cta: '' });
  const [variantB, setVariantB] = useState({ title: '', caption: '', cta: '' });
  const [variantC, setVariantC] = useState({ title: '', caption: '', cta: '' });
  const [hasGenerated, setHasGenerated] = useState(false);

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    setIsLoading(true);
    try {
      const data = await api.getABTests();
      setTests(data);
    } catch (err) {
      console.error('Erro ao carregar testes A/B:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateVariations = async () => {
    if (!topic.trim()) {
      alert('Por favor, informe o tópico ou ideia do post.');
      return;
    }
    setIsGenerating(true);
    try {
      const res = await api.generateABTestVariations({
        topic,
        niche,
        network,
      });
      setVariantA(res.variantA);
      setVariantB(res.variantB);
      setVariantC(res.variantC);
      setHasGenerated(true);
    } catch (err: any) {
      alert(err.message || 'Erro ao gerar variações com IA.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveTest = async () => {
    if (!variantA.title || !variantB.title) {
      alert('Gere ou preencha pelo menos a Variante A e B.');
      return;
    }
    setIsSaving(true);
    try {
      await api.createABTest({
        title: `A/B Test: ${topic || 'Variações de Titulo & CTA'}`,
        niche,
        network,
        variantA,
        variantB,
        variantC: variantC.title ? variantC : undefined,
      });
      await loadTests();
      setIsModalOpen(false);
      resetModalForm();
    } catch (err: any) {
      alert(err.message || 'Erro ao criar teste A/B.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectWinner = async (testId: string, winner: 'A' | 'B' | 'C') => {
    try {
      await api.selectABWinner(testId, winner);
      await loadTests();
    } catch (err: any) {
      alert(err.message || 'Erro ao definir vencedor.');
    }
  };

  const handleDeleteTest = async (testId: string) => {
    if (!confirm('Deseja excluir este teste A/B?')) return;
    try {
      await api.deleteABTest(testId);
      await loadTests();
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir teste.');
    }
  };

  const resetModalForm = () => {
    setTopic('');
    setVariantA({ title: '', caption: '', cta: '' });
    setVariantB({ title: '', caption: '', cta: '' });
    setVariantC({ title: '', caption: '', cta: '' });
    setHasGenerated(false);
  };

  const filteredTests = tests.filter((t) => {
    if (filter === 'active') return t.status === 'active';
    if (filter === 'completed') return t.status === 'completed';
    return true;
  });

  const getNetworkIcon = (net: SocialNetwork) => {
    switch (net) {
      case 'instagram':
        return <Instagram className="w-4 h-4 text-pink-400" />;
      case 'tiktok':
        return <Video className="w-4 h-4 text-cyan-400" />;
      case 'facebook':
        return <Facebook className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="bg-gradient-to-r from-purple-900/40 via-slate-800 to-sky-900/40 border border-purple-500/30 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Otimização de Conversão por IA</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Testes A/B Inteligentes de Títulos & CTAs
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Utilize a IA Gemini para criar 3 abordagens de alta conversão (Gancho Direto, Curiosidade e Urgência) para os seus posts. Meça os cliques e leads convertidos e escale apenas o que traz receita real.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="shrink-0 inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 text-white font-bold text-xs sm:text-sm transition-all shadow-lg hover:shadow-purple-500/2 font-sans cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Criar Teste A/B com IA</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filter === 'all'
                ? 'bg-purple-600 text-white shadow'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Todos ({tests.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filter === 'active'
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Em Andamento ({tests.filter((t) => t.status === 'active').length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filter === 'completed'
                ? 'bg-sky-600 text-white shadow'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Concluídos ({tests.filter((t) => t.status === 'completed').length})
          </button>
        </div>

        <span className="text-xs text-slate-400 hidden sm:inline">
          Mostrando {filteredTests.length} testes configurados
        </span>
      </div>

      {/* Tests Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-3">
          <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          <span className="text-xs text-slate-400 font-medium">
            Carregando variações e estatísticas de testes A/B...
          </span>
        </div>
      ) : filteredTests.length === 0 ? (
        <div className="text-center py-12 bg-slate-800/40 border border-slate-700/60 rounded-2xl p-8 space-y-3">
          <Split className="w-10 h-10 text-purple-400 mx-auto opacity-80" />
          <h3 className="text-base font-bold text-white">Nenhum teste A/B encontrado</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Crie seu primeiro teste A/B para comparar copys, títulos e chamadas para ação (CTAs) em seus posts agendados.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Criar Novo Teste Agora</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredTests.map((test) => {
            const isCompleted = test.status === 'completed';
            const variantsList = [
              { key: 'A' as const, data: test.variantA, label: 'Variante A (Gancho Direto)' },
              { key: 'B' as const, data: test.variantB, label: 'Variante B (Curiosidade & Pergunta)' },
              ...(test.variantC ? [{ key: 'C' as const, data: test.variantC, label: 'Variante C (Urgência & Escassez)' }] : [])
            ];

            // Find variant with highest conversion rate
            const bestVariantKey = variantsList.reduce((best, curr) => 
              (curr.data.conversionRate > best.data.conversionRate ? curr : best), variantsList[0]
            ).key;

            return (
              <div
                key={test.id}
                className={`bg-[#1e293b] border rounded-2xl p-6 space-y-6 shadow-xl transition-all ${
                  isCompleted
                    ? 'border-emerald-500/40 bg-emerald-950/10'
                    : 'border-slate-700 hover:border-purple-500/40'
                }`}
              >
                {/* Header of Test Card */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-700/80 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-1.5 rounded-lg bg-slate-800 border border-slate-700">
                        {getNetworkIcon(test.network)}
                      </div>
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        {test.network} • {test.niche}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          isCompleted
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {isCompleted ? 'Finalizado' : 'Em Andamento'}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">{test.title}</h3>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0">
                    {isCompleted ? (
                      <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold">
                        <Trophy className="w-4 h-4 text-amber-300" />
                        <span>Vencedor: Variante {test.winnerVariant}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-purple-300 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20 font-medium">
                        Melhor Atual: <strong className="text-white">Variante {bestVariantKey}</strong> ({variantsList.find(v => v.key === bestVariantKey)?.data.conversionRate}% Conv.)
                      </span>
                    )}

                    <button
                      onClick={() => handleDeleteTest(test.id)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      title="Excluir Teste"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Variant Cards Comparison Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {variantsList.map(({ key, data, label }) => {
                    const isWinner = isCompleted && test.winnerVariant === key;
                    const isCurrentLeader = !isCompleted && bestVariantKey === key;

                    return (
                      <div
                        key={key}
                        className={`p-4 rounded-xl border flex flex-col justify-between space-y-4 relative transition-all ${
                          isWinner
                            ? 'bg-emerald-900/20 border-emerald-500 shadow-lg ring-1 ring-emerald-500/50'
                            : isCurrentLeader
                            ? 'bg-purple-950/20 border-purple-500/50'
                            : 'bg-slate-800/60 border-slate-700/80'
                        }`}
                      >
                        {isWinner && (
                          <div className="absolute -top-3 left-4 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase flex items-center space-x-1 shadow">
                            <Trophy className="w-3 h-3 fill-current" />
                            <span>Vencedor Escolhido</span>
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-300">{label}</span>
                            <span className="text-xs font-black px-2 py-0.5 rounded bg-slate-900 text-purple-300 border border-slate-700">
                              Variante {key}
                            </span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5">
                            <p className="text-xs font-bold text-white line-clamp-2">
                              "{data.title}"
                            </p>
                            <p className="text-[11px] text-slate-400 line-clamp-3 leading-relaxed">
                              {data.caption}
                            </p>
                          </div>

                          <div className="p-2 rounded bg-purple-950/30 border border-purple-500/20 text-[11px] font-medium text-purple-200">
                            <strong>CTA:</strong> {data.cta}
                          </div>
                        </div>

                        {/* Metrics Breakdown */}
                        <div className="pt-2 border-t border-slate-700/60 space-y-2">
                          <div className="grid grid-cols-3 gap-1 text-center text-[10px]">
                            <div className="bg-slate-900/60 p-1.5 rounded border border-slate-800">
                              <span className="block text-slate-400">Impr.</span>
                              <strong className="text-white font-mono">{data.impressions}</strong>
                            </div>
                            <div className="bg-slate-900/60 p-1.5 rounded border border-slate-800">
                              <span className="block text-slate-400">Cliques</span>
                              <strong className="text-sky-300 font-mono">{data.clicks}</strong>
                            </div>
                            <div className="bg-slate-900/60 p-1.5 rounded border border-slate-800">
                              <span className="block text-slate-400">Vendas</span>
                              <strong className="text-emerald-300 font-mono">{data.conversions}</strong>
                            </div>
                          </div>

                          {/* Conversion Bar */}
                          <div>
                            <div className="flex justify-between items-center text-[11px] mb-1">
                              <span className="text-slate-400">Taxa de Conversão</span>
                              <strong className="text-emerald-400 font-extrabold">{data.conversionRate}%</strong>
                            </div>
                            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  isWinner
                                    ? 'bg-emerald-400'
                                    : 'bg-gradient-to-r from-purple-500 to-sky-400'
                                }`}
                                style={{ width: `${Math.min(data.conversionRate * 3, 100)}%` }}
                              />
                            </div>
                          </div>

                          {!isCompleted && (
                            <button
                              onClick={() => handleSelectWinner(test.id, key)}
                              className="w-full mt-2 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Declarar Vencedor {key}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE A/B TEST MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#1e293b] border border-purple-500/40 rounded-2xl max-w-3xl w-full p-6 space-y-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Split className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Criar Novo Teste A/B com IA</h3>
                  <p className="text-xs text-slate-400">
                    O Gemini vai gerar 3 variações com estratégias diferentes de títulos e CTAs.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  resetModalForm();
                }}
                className="text-slate-400 hover:text-white font-bold p-2 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Form Step 1: Input Topic & Params */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Rede Social do Teste
                  </label>
                  <select
                    value={network}
                    onChange={(e) => setNetwork(e.target.value as SocialNetwork)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="instagram">Instagram (Reels / Feed)</option>
                    <option value="tiktok">TikTok (Vídeos Curtos)</option>
                    <option value="facebook">Facebook (Post / Grupos)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Nicho de Atuação
                  </label>
                  <input
                    type="text"
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    placeholder="Ex: Saúde & Esporte, Finanças, MKT..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tópico ou Ideia do Post *
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Ex: Guia definitivo para aumentar foco e energia no trabalho"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleGenerateVariations}
                  disabled={isGenerating || !topic.trim()}
                  className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Gerando Copys com IA Gemini...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-purple-200" />
                      <span>{hasGenerated ? 'Regerar Variações' : 'Gerar 3 Variações com IA'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Form Step 2: Edit Generated Variants */}
            {hasGenerated && (
              <div className="space-y-4 pt-4 border-t border-slate-700">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-purple-300">
                  Variações Geradas pela IA (Edite se necessário):
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Variant A */}
                  <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-3.5 space-y-2.5">
                    <span className="text-xs font-bold text-purple-300 block">Variante A (Gancho Direto)</span>
                    <input
                      type="text"
                      value={variantA.title}
                      onChange={(e) => setVariantA({ ...variantA, title: e.target.value })}
                      placeholder="Título A"
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white font-bold"
                    />
                    <textarea
                      value={variantA.caption}
                      onChange={(e) => setVariantA({ ...variantA, caption: e.target.value })}
                      placeholder="Legenda A"
                      rows={3}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-300"
                    />
                    <input
                      type="text"
                      value={variantA.cta}
                      onChange={(e) => setVariantA({ ...variantA, cta: e.target.value })}
                      placeholder="CTA A"
                      className="w-full bg-purple-950/40 border border-purple-500/30 rounded-lg p-2 text-xs text-purple-200"
                    />
                  </div>

                  {/* Variant B */}
                  <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-3.5 space-y-2.5">
                    <span className="text-xs font-bold text-sky-300 block">Variante B (Curiosidade & Pergunta)</span>
                    <input
                      type="text"
                      value={variantB.title}
                      onChange={(e) => setVariantB({ ...variantB, title: e.target.value })}
                      placeholder="Título B"
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white font-bold"
                    />
                    <textarea
                      value={variantB.caption}
                      onChange={(e) => setVariantB({ ...variantB, caption: e.target.value })}
                      placeholder="Legenda B"
                      rows={3}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-300"
                    />
                    <input
                      type="text"
                      value={variantB.cta}
                      onChange={(e) => setVariantB({ ...variantB, cta: e.target.value })}
                      placeholder="CTA B"
                      className="w-full bg-sky-950/40 border border-sky-500/30 rounded-lg p-2 text-xs text-sky-200"
                    />
                  </div>

                  {/* Variant C */}
                  <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-3.5 space-y-2.5">
                    <span className="text-xs font-bold text-emerald-300 block">Variante C (Urgência & Oferta)</span>
                    <input
                      type="text"
                      value={variantC.title}
                      onChange={(e) => setVariantC({ ...variantC, title: e.target.value })}
                      placeholder="Título C"
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white font-bold"
                    />
                    <textarea
                      value={variantC.caption}
                      onChange={(e) => setVariantC({ ...variantC, caption: e.target.value })}
                      placeholder="Legenda C"
                      rows={3}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-300"
                    />
                    <input
                      type="text"
                      value={variantC.cta}
                      onChange={(e) => setVariantC({ ...variantC, cta: e.target.value })}
                      placeholder="CTA C"
                      className="w-full bg-emerald-950/40 border border-emerald-500/30 rounded-lg p-2 text-xs text-emerald-200"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-3">
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveTest}
                    disabled={isSaving}
                    className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>Salvar e Lançar Teste A/B</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
