import React, { useState } from 'react';
import { Ebook, EbookQuestionnaire, WritingStyle } from '../types';
import { api } from '../services/api';
import { downloadEbookPDF } from '../utils/pdfGenerator';
import { getRealStockPhotoUrl, STOCK_PHOTOS_BY_CATEGORY } from '../utils/imageGenerator';
import {
  BookOpen,
  Sparkles,
  Loader2,
  Download,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  FileText,
  UserCheck,
  Target,
  Layers,
  Key,
  DollarSign,
  Palette,
  Send,
  Image as ImageIcon,
  Wand2,
  RefreshCw,
  Eye,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface EbookCreatorViewProps {
  onEbookCreated: (ebook: Ebook) => void;
  onNavigate: (tab: string) => void;
}

const NICHES = [
  'Saúde & Esporte',
  'Tecnologia & Programação',
  'Negócios & Empreendedorismo',
  'Finanças & Investimentos',
  'Marketing & Vendas',
  'Desenvolvimento Pessoal',
  'Culinária & Gastronomia',
  'Moda & Estilo',
  'Lazer & Viagens',
  'Biografia & Histórias Reais'
];

const WRITING_STYLES: { value: WritingStyle; label: string; desc: string }[] = [
  { value: 'persuasivo', label: 'Persuasivo / Vendas', desc: 'Focado em engajar leitores e levá-los à ação de compra.' },
  { value: 'casual', label: 'Casual / Conversacional', desc: 'Tom leve, amigável e acessível para fácil leitura.' },
  { value: 'formal', label: 'Formal / Corporativo', desc: 'Linguagem elegante, objetiva e profissional.' },
  { value: 'tecnico', label: 'Técnico / Educacional', desc: 'Rico em detalhes técnicos, metodologias e passos práticos.' },
  { value: 'motivacional', label: 'Motivacional / Inspiracional', desc: 'Encorajador, focado em supera cão e transformação.' },
];

export const EbookCreatorView: React.FC<EbookCreatorViewProps> = ({
  onEbookCreated,
  onNavigate,
}) => {
  const [formData, setFormData] = useState<EbookQuestionnaire>({
    topic: '',
    targetAudienceAge: '25-45',
    targetAudienceProfession: 'Profissionais e Empreendedores',
    targetAudienceInterests: 'Produtividade, Saúde, Crescimento de Negócios',
    niche: 'Saúde & Esporte',
    writingStyle: 'persuasivo',
    chaptersCount: 4,
    keywords: 'alta performance, resultados, rotina matinal, sucesso',
    authorName: 'Facilitlying AI Studio',
    salesLink: 'https://kiwify.app/m/facilitlying-ebook',
    customImagePrompt: '',
    imageStyle: '3d-render',
    includeImages: true,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [generatedEbook, setGeneratedEbook] = useState<Ebook | null>(null);
  const [expandedChapter, setExpandedChapter] = useState<number | null>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [readerChapter, setReaderChapter] = useState<number>(0); // 0 = Cover, 1..N = Chapters, N+1 = CTA

  const handleDownloadPDF = async () => {
    if (!generatedEbook || isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      await downloadEbookPDF(generatedEbook);
    } catch (err) {
      console.error('Error downloading PDF:', err);
      setErrorMsg('Ocorreu um erro ao gerar o PDF do eBook.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // AI Image Prompt states
  const [isSuggestingMainPrompt, setIsSuggestingMainPrompt] = useState(false);
  const [suggestingChapterPrompt, setSuggestingChapterPrompt] = useState<number | null>(null);
  const [generatingChapterImg, setGeneratingChapterImg] = useState<number | null>(null);
  const [chapterPromptInputs, setChapterPromptInputs] = useState<Record<number, string>>({});

  const handleSuggestMainPrompt = async () => {
    if (!formData.topic.trim()) {
      setErrorMsg('Informe o Tema do eBook para sugerir um prompt visual.');
      return;
    }
    setErrorMsg(null);
    setIsSuggestingMainPrompt(true);
    try {
      const res = await api.generateImagePrompt({
        title: formData.topic,
        topic: formData.topic,
        niche: formData.niche,
        style: formData.imageStyle,
      });
      setFormData((prev) => ({ ...prev, customImagePrompt: res.prompt }));
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Falha ao gerar sugestão de prompt.');
    } finally {
      setIsSuggestingMainPrompt(false);
    }
  };

  const handleSuggestChapterPrompt = async (chapNum: number, title: string, summary: string) => {
    setSuggestingChapterPrompt(chapNum);
    try {
      const res = await api.generateImagePrompt({
        title,
        summary,
        topic: generatedEbook?.topic,
        niche: generatedEbook?.niche,
        style: generatedEbook?.imageStyle,
      });
      setChapterPromptInputs((prev) => ({ ...prev, [chapNum]: res.prompt }));
    } catch (err) {
      console.error(err);
    } finally {
      setSuggestingChapterPrompt(null);
    }
  };

  const handleRegenerateChapterArtwork = async (chapNum: number, title: string) => {
    if (!generatedEbook) return;
    setGeneratingChapterImg(chapNum);
    const targetPrompt = chapterPromptInputs[chapNum] || generatedEbook.chapters.find((c) => c.chapterNumber === chapNum)?.imagePrompt || title;

    try {
      const res = await api.generateChapterArtwork({
        prompt: targetPrompt,
        title,
        style: generatedEbook.imageStyle || '3d-render',
        chapterNum: chapNum,
      });

      const updatedChapters = generatedEbook.chapters.map((c) => {
        if (c.chapterNumber === chapNum) {
          return {
            ...c,
            imagePrompt: targetPrompt,
            imageUrl: res.imageUrl,
          };
        }
        return c;
      });

      const updatedEbook = { ...generatedEbook, chapters: updatedChapters };
      setGeneratedEbook(updatedEbook);
      onEbookCreated(updatedEbook);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingChapterImg(null);
    }
  };

  const handleSetChapterRealPhoto = (chapNum: number, title: string) => {
    if (!generatedEbook) return;
    const photoUrl = getRealStockPhotoUrl(`${title} ${generatedEbook.topic}`, chapNum);
    const updatedChapters = generatedEbook.chapters.map((c) => {
      if (c.chapterNumber === chapNum) {
        return { ...c, imageUrl: photoUrl };
      }
      return c;
    });
    const updated = { ...generatedEbook, chapters: updatedChapters };
    setGeneratedEbook(updated);
    onEbookCreated(updated);
  };

  const handleUpdateChapterImageUrl = (chapNum: number, url: string) => {
    if (!generatedEbook) return;
    const updatedChapters = generatedEbook.chapters.map((c) => {
      if (c.chapterNumber === chapNum) {
        return { ...c, imageUrl: url };
      }
      return c;
    });
    const updated = { ...generatedEbook, chapters: updatedChapters };
    setGeneratedEbook(updated);
    onEbookCreated(updated);
  };

  const handleUpdateCoverImageUrl = (url: string) => {
    if (!generatedEbook) return;
    const updated = { ...generatedEbook, coverImageUrl: url };
    setGeneratedEbook(updated);
    onEbookCreated(updated);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.topic.trim()) {
      setErrorMsg('Por favor, informe o Tema do eBook.');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);
    setGenerationStep('Conectando ao modelo Gemini AI...');

    const steps = [
      'Analisando perfil do público-alvo e nicho...',
      'Gerando índice persuasivo e títulos de capítulos...',
      'Redigindo conteúdo rico e pontos-chave com IA...',
      'Gerando ilustrações customizadas para os capítulos...',
      'Formatando capa, estilos e numeração de páginas...',
      'Compilando versão final para download em PDF...'
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < steps.length) {
        setGenerationStep(steps[stepIdx]);
        stepIdx++;
      }
    }, 1500);

    try {
      const ebook = await api.generateEbook(formData);
      clearInterval(interval);
      setGeneratedEbook(ebook);
      
      // Initialize chapter prompt inputs map
      const initialPrompts: Record<number, string> = {};
      ebook.chapters.forEach((c) => {
        initialPrompts[c.chapterNumber] = c.imagePrompt || `Ilustração em alta qualidade sobre ${c.title}`;
      });
      setChapterPromptInputs(initialPrompts);

      onEbookCreated(ebook);
    } catch (err: any) {
      clearInterval(interval);
      console.error(err);
      setErrorMsg(err.message || 'Erro ao gerar eBook com a IA Gemini.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* Title Header */}
      <div className="text-left border-b border-slate-700/50 pb-5">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span>Criação de Conteúdo por IA</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Gerador de eBooks com IA
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Preencha o questionário abaixo para que o Gemini gere o conteúdo completo e formate um PDF profissional pronto para vendas.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-semibold flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="text-red-400 hover:text-white">✕</button>
        </div>
      )}

      {/* QUESTIONNAIRE FORM */}
      {!generatedEbook && !isGenerating && (
        <form onSubmit={handleGenerate} className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 md:p-8 space-y-6 shadow-xl">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Tema / Título */}
            <div className="md:col-span-2 space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-sky-400" />
                <span>Tema do eBook / Título Pretendido *</span>
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Como Aumentar a Produtividade no Trabalho sem Ter Burnout"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Nicho */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-sky-400" />
                <span>Nicho do Mercado</span>
              </label>
              <select
                value={formData.niche}
                onChange={(e) => setFormData({ ...formData, niche: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
              >
                {NICHES.map((n) => (
                  <option key={n} value={n} className="bg-slate-900 text-slate-200">
                    {n}
                  </option>
                ))}
              </select>
            </div>

            {/* Nome do Autor */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-sky-400" />
                <span>Nome do Autor (Para a Capa)</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Dra. Ana Paula Silva ou Sua Marca"
                value={formData.authorName}
                onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Público Alvo - Idade & Profissão */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-sky-400" />
                <span>Faixa Etária do Público-Alvo</span>
              </label>
              <input
                type="text"
                placeholder="Ex: 25-45 anos"
                value={formData.targetAudienceAge}
                onChange={(e) => setFormData({ ...formData, targetAudienceAge: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Público Alvo - Profissão */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-sky-400" />
                <span>Profissão do Leitor Ideal</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Empreendedores, Atletas, Estudantes"
                value={formData.targetAudienceProfession}
                onChange={(e) => setFormData({ ...formData, targetAudienceProfession: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Público Alvo - Interesses */}
            <div className="md:col-span-2 space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span>Interesses e Dores Principais do Leitor</span>
              </label>
              <input
                type="text"
                placeholder="Ex: Busca emagrecimento saudável, quer faturar mais, ter mais tempo livre"
                value={formData.targetAudienceInterests}
                onChange={(e) => setFormData({ ...formData, targetAudienceInterests: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Estilo de Escrita */}
            <div className="md:col-span-2 space-y-2 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-sky-400" />
                <span>Estilo de Escrita da IA</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {WRITING_STYLES.map((st) => {
                  const isSel = formData.writingStyle === st.value;
                  return (
                    <button
                      type="button"
                      key={st.value}
                      onClick={() => setFormData({ ...formData, writingStyle: st.value })}
                      className={`p-3 rounded-lg text-left border transition-all ${
                        isSel
                          ? 'bg-sky-500/10 border-sky-500 text-white'
                          : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-100">{st.label}</p>
                      <p className="text-[10px] text-slate-400 mt-1 leading-snug">{st.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Estilo Visual das Imagens */}
            <div className="md:col-span-2 space-y-2 text-left pt-2 border-t border-slate-700/50">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-sky-400" />
                <span>Estilo Visual das Imagens do PDF (Ilustrações por IA)</span>
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { value: '3d-render', label: '3D Render', desc: 'Objetos 3D com iluminação estúdio' },
                  { value: 'photorealistic', label: 'Fotorrealista', desc: 'Fotografia de alta qualidade' },
                  { value: 'cartoonish', label: 'Desenho / Cartoon', desc: 'Vetor moderno e amigável' },
                  { value: 'abstract', label: 'Arte Abstrata', desc: 'Geometria e degradês orgânicos' },
                  { value: 'minimalist', label: 'Minimalista', desc: 'Linhas finas e estilo escandinavo' },
                  { value: 'cyberpunk', label: 'Cyberpunk', desc: 'Luzes neon e tema futurista' },
                  { value: 'flat-art', label: 'Arte Plana', desc: 'Ilustração editorial limpa' },
                ].map((st) => {
                  const isSel = (formData.imageStyle || '3d-render') === st.value;
                  return (
                    <button
                      type="button"
                      key={st.value}
                      onClick={() => setFormData({ ...formData, imageStyle: st.value as any, includeImages: true })}
                      className={`p-2.5 rounded-lg text-left border transition-all ${
                        isSel
                          ? 'bg-sky-500/15 border-sky-500 text-white shadow-sm'
                          : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-200">{st.label}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{st.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Custom Image Prompt Input */}
              <div className="pt-2 text-left space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-sky-400" />
                    <span>Prompt / Instrução Visual de Ilustrações por IA</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleSuggestMainPrompt}
                    disabled={isSuggestingMainPrompt}
                    className="inline-flex items-center space-x-1.5 text-[11px] font-bold text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 px-2.5 py-1 rounded-md border border-sky-500/30 transition-all self-start sm:self-auto disabled:opacity-50"
                  >
                    {isSuggestingMainPrompt ? (
                      <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
                    ) : (
                      <Wand2 className="w-3 h-3 text-sky-400" />
                    )}
                    <span>Sugerir Prompt com IA</span>
                  </button>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    placeholder="Ex: Pessoas focadas em escritório moderno, gráficos de crescimento em holograma 3D, luz azul estúdio"
                    value={formData.customImagePrompt || ''}
                    onChange={(e) => setFormData({ ...formData, customImagePrompt: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <p className="text-[10px] text-slate-400">
                  A IA gerará automaticamente uma ilustração exclusiva e personalizada para a capa e para cada capítulo do eBook em PDF com base no estilo selecionado e neste prompt.
                </p>
              </div>
            </div>

            {/* Número de Capítulos */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-sky-400" />
                <span>Número de Capítulos ({formData.chaptersCount})</span>
              </label>
              <input
                type="range"
                min={3}
                max={8}
                value={formData.chaptersCount}
                onChange={(e) => setFormData({ ...formData, chaptersCount: parseInt(e.target.value) })}
                className="w-full accent-sky-500 bg-slate-800"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                <span>3 Capítulos</span>
                <span>5 Capítulos (Recomendado)</span>
                <span>8 Capítulos</span>
              </div>
            </div>

            {/* Link de Vendas */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Link da Página de Vendas / WhatsApp</span>
              </label>
              <input
                type="url"
                placeholder="Ex: https://kiwify.app/m/meu-ebook"
                value={formData.salesLink}
                onChange={(e) => setFormData({ ...formData, salesLink: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Palavras-chave */}
            <div className="md:col-span-2 space-y-1.5 text-left">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-sky-400" />
                <span>Palavras-chave Principais (Separadas por vírgula)</span>
              </label>
              <input
                type="text"
                placeholder="Ex: emagrecimento rápido, dieta flexível, saúde, receitas fit"
                value={formData.keywords}
                onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg bg-slate-800/50 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

          </div>

          <div className="pt-4 border-t border-slate-700/80 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>Gerar eBook Completo com Gemini IA</span>
            </button>
          </div>

        </form>
      )}

      {/* GENERATION PROGRESS SCREEN */}
      {isGenerating && (
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-12 text-center space-y-6 shadow-2xl">
          <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-sky-500/20 border-t-sky-400 animate-spin"></div>
            <div className="absolute inset-2 rounded-full bg-[#0f172a] flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-sky-400 animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white">Criando seu eBook com IA Gemini</h3>
            <p className="text-xs font-semibold text-sky-400 animate-pulse">{generationStep}</p>
          </div>

          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Estamos redigindo o conteúdo completo, estruturando capítulos e gerando a formatação do PDF. Isso leva de 10 a 20 segundos.
          </p>
        </div>
      )}

      {/* GENERATED EBOOK PREVIEW & ACTION SCREEN */}
      {generatedEbook && !isGenerating && (
        <div className="space-y-6 text-left">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">eBook Gerado com Diagramação Profissional!</h2>
                <p className="text-xs text-slate-300">Pronto para visualização interativa, download em PDF ou automação no WhatsApp.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
              <button
                onClick={() => {
                  setReaderChapter(0);
                  setIsReaderOpen(true);
                }}
                className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 border border-sky-500/30 text-xs font-bold transition-all"
              >
                <Eye className="w-4 h-4 text-sky-400" />
                <span>Modo Leitor Interativo</span>
              </button>

              <button
                onClick={() => setGeneratedEbook(null)}
                className="px-3.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold"
              >
                Criar Outro
              </button>
              
              <button
                onClick={handleDownloadPDF}
                disabled={isExportingPdf}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md disabled:opacity-50"
              >
                {isExportingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{isExportingPdf ? 'Gerando PDF...' : 'Baixar PDF Completo'}</span>
              </button>
            </div>
          </div>

          {/* EBOOK CARD DETAILS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Cover Column */}
            <div className="space-y-4">
              <div
                className="w-full aspect-[3/4] rounded-2xl p-6 flex flex-col justify-between text-white shadow-2xl relative overflow-hidden border border-white/10 group"
                style={{ backgroundColor: generatedEbook.coverColorHex || '#0f172a' }}
              >
                {/* Background Artwork Image if present */}
                {generatedEbook.coverImageUrl && (
                  <div className="absolute inset-0 z-0 opacity-40 group-hover:opacity-60 transition-opacity">
                    <img
                      src={generatedEbook.coverImageUrl}
                      alt="Capa do eBook"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/60 to-transparent"></div>
                  </div>
                )}

                <div className="relative z-10 flex justify-between items-center text-[10px] font-bold tracking-widest uppercase opacity-90 border-b border-white/20 pb-3">
                  <span className="bg-white/10 backdrop-blur-md px-2 py-0.5 rounded border border-white/10">FACILITLYING EBOOK</span>
                  <span className="text-sky-300">{generatedEbook.niche}</span>
                </div>

                <div className="relative z-10 space-y-3 my-auto text-center">
                  {/* Cover Illustration Image Box */}
                  {generatedEbook.coverImageUrl && (
                    <div className="my-2 rounded-xl overflow-hidden border border-white/20 shadow-lg mx-auto max-w-[200px] aspect-video">
                      <img
                        src={generatedEbook.coverImageUrl}
                        alt="Ilustração da Capa"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <h2 className="text-2xl font-black tracking-tight leading-snug drop-shadow-md text-white">
                    {generatedEbook.title}
                  </h2>
                  <p className="text-xs font-medium text-slate-200 opacity-95 line-clamp-3">
                    {generatedEbook.subtitle}
                  </p>
                </div>

                <div className="relative z-10 bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/20 shadow-lg">
                  <p className="text-[10px] uppercase tracking-wider opacity-80 font-semibold text-slate-300">Autor(a)</p>
                  <p className="text-sm font-bold text-white">{generatedEbook.author}</p>
                </div>
              </div>

              <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-4 space-y-3">
                <p className="text-xs font-bold text-slate-200">Ações Rápidas:</p>

                <button
                  onClick={() => {
                    setReaderChapter(0);
                    setIsReaderOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 border border-sky-500/30 text-xs font-bold transition-all"
                >
                  <span className="flex items-center gap-2">
                    <Eye className="w-3.5 h-3.5 text-sky-400" />
                    <span>Visualizar no Leitor de E-book</span>
                  </span>
                  <span>→</span>
                </button>

                <button
                  onClick={handleDownloadPDF}
                  disabled={isExportingPdf}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
                >
                  <span className="flex items-center gap-2">
                    {isExportingPdf ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-white" />
                    )}
                    <span>{isExportingPdf ? 'Exportando PDF...' : 'Baixar PDF Diagramado'}</span>
                  </span>
                  <span>↓</span>
                </button>

                <button
                  onClick={() => onNavigate('tiledesk')}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-sky-400 border border-sky-500/30 text-xs font-semibold transition-all"
                >
                  <span className="flex items-center gap-2">
                    <Send className="w-3.5 h-3.5 text-sky-400" />
                    <span>Conectar ao Funil do WhatsApp</span>
                  </span>
                  <span>→</span>
                </button>
              </div>
            </div>

            {/* Chapters & Content Column */}
            <div className="lg:col-span-2 space-y-4">
              
              <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-4">
                <div className="border-b border-slate-700 pb-3 flex justify-between items-center">
                  <div>
                    <h3 className="text-base font-bold text-white">Índice e Ilustrações dos Capítulos</h3>
                    <p className="text-xs text-slate-400">Clique em cada capítulo para visualizar o texto formatado e a arte gerada por IA</p>
                  </div>
                  <span className="text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2.5 py-1 rounded-full font-bold">
                    {generatedEbook.chapters.length} Capítulos
                  </span>
                </div>

                <div className="space-y-3">
                  {generatedEbook.chapters.map((chap) => {
                    const isExpanded = expandedChapter === chap.chapterNumber;

                    return (
                      <div
                        key={chap.chapterNumber}
                        className="border border-slate-700/80 rounded-xl overflow-hidden bg-slate-800/40"
                      >
                        <button
                          onClick={() => setExpandedChapter(isExpanded ? null : chap.chapterNumber)}
                          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-800/60 transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            {chap.imageUrl && (
                              <img
                                src={chap.imageUrl}
                                alt={`Arte do Cap. ${chap.chapterNumber}`}
                                className="w-11 h-11 rounded-lg object-cover border border-slate-700 shadow-sm shrink-0"
                              />
                            )}
                            <div>
                              <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block">
                                Capítulo {chap.chapterNumber}
                              </span>
                              <span className="text-sm font-extrabold text-white leading-tight block">
                                {chap.title}
                              </span>
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="p-5 sm:p-6 border-t border-slate-700 space-y-5 text-sm text-slate-200 leading-relaxed bg-[#0f172a] break-words overflow-hidden">
                            
                            {/* Chapter Illustration & AI Prompt Controls */}
                            <div className="space-y-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                              {chap.imageUrl && (
                                <div className="space-y-1.5">
                                  <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950 shadow-xl max-h-72 flex justify-center relative group">
                                    <img
                                      src={chap.imageUrl}
                                      alt={`Ilustração do Capítulo ${chap.chapterNumber}`}
                                      className="w-full h-full object-cover"
                                    />
                                    <div className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded text-[10px] text-sky-400 font-bold border border-slate-700">
                                      Capítulo {chap.chapterNumber}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Image Prompt Control Box */}
                              <div className="space-y-2 pt-1">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                                  <label className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                                    <Wand2 className="w-3.5 h-3.5 text-sky-400" />
                                    <span>Ilustração / Foto do Capítulo {chap.chapterNumber}:</span>
                                  </label>

                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleSetChapterRealPhoto(chap.chapterNumber, chap.title)}
                                      className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 hover:text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 px-2.5 py-1 rounded border border-amber-500/30 transition-all"
                                    >
                                      <ImageIcon className="w-3 h-3 text-amber-400" />
                                      <span>Foto Real Unsplash</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleSuggestChapterPrompt(chap.chapterNumber, chap.title, chap.summary)}
                                      disabled={suggestingChapterPrompt === chap.chapterNumber}
                                      className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded border border-slate-700 transition-all disabled:opacity-50"
                                    >
                                      {suggestingChapterPrompt === chap.chapterNumber ? (
                                        <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
                                      ) : (
                                        <Sparkles className="w-3 h-3 text-sky-400" />
                                      )}
                                      <span>Sugerir IA</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleRegenerateChapterArtwork(chap.chapterNumber, chap.title)}
                                      disabled={generatingChapterImg === chap.chapterNumber}
                                      className="inline-flex items-center gap-1.5 text-[10px] font-bold text-white bg-sky-600 hover:bg-sky-500 px-2.5 py-1 rounded shadow-sm transition-all disabled:opacity-50"
                                    >
                                      {generatingChapterImg === chap.chapterNumber ? (
                                        <Loader2 className="w-3 h-3 animate-spin text-white" />
                                      ) : (
                                        <RefreshCw className="w-3 h-3 text-white" />
                                      )}
                                      <span>Regerar Arte</span>
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <textarea
                                    rows={2}
                                    placeholder="Descreva a cena, objetos, cores e elementos para ilustrar este capítulo..."
                                    value={chapterPromptInputs[chap.chapterNumber] ?? chap.imagePrompt ?? ''}
                                    onChange={(e) =>
                                      setChapterPromptInputs({
                                        ...chapterPromptInputs,
                                        [chap.chapterNumber]: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500 resize-none"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                                    <ImageIcon className="w-3 h-3 text-slate-400" />
                                    <span>Ou cole o link direto de uma foto real (Google Imagens, Unsplash, Pexels):</span>
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="https://images.unsplash.com/photo-..."
                                    value={chap.imageUrl || ''}
                                    onChange={(e) => handleUpdateChapterImageUrl(chap.chapterNumber, e.target.value)}
                                    className="w-full px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-white text-[11px] placeholder:text-slate-600 focus:outline-none focus:border-sky-500"
                                  />
                                </div>

                                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0" />
                                  <span>As artes atualizadas serão automaticamente incluídas na exportação em PDF do eBook.</span>
                                </p>
                              </div>
                            </div>

                            <p className="italic text-slate-200 bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 text-xs sm:text-sm">
                              "{chap.summary}"
                            </p>
                            
                            <div className="whitespace-pre-line text-slate-100 leading-relaxed text-sm space-y-3 font-normal">
                              {chap.content}
                            </div>

                            {chap.keyTakeaways && chap.keyTakeaways.length > 0 && (
                              <div className="mt-5 p-5 rounded-xl bg-sky-500/10 border border-sky-500/30 space-y-3">
                                <p className="text-xs sm:text-sm font-extrabold text-sky-300 flex items-center gap-2">
                                  <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
                                  <span>Pontos-Chave Práticos Deste Capítulo:</span>
                                </p>
                                <ul className="space-y-2 text-slate-100 text-xs sm:text-sm">
                                  {chap.keyTakeaways.map((tk, idx) => (
                                    <li key={idx} className="flex items-start gap-2.5">
                                      <span className="text-emerald-400 font-bold shrink-0 mt-0.5">✓</span>
                                      <span className="leading-snug">{tk}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

          </div>

          {/* INTERACTIVE E-BOOK READER MODAL */}
          {isReaderOpen && generatedEbook && (
            <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
              <div className="bg-[#0f172a] border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
                
                {/* Reader Header Bar */}
                <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div className="flex items-center space-x-3">
                    <BookOpen className="w-5 h-5 text-sky-400" />
                    <div>
                      <h3 className="text-sm font-bold text-white line-clamp-1">{generatedEbook.title}</h3>
                      <p className="text-[11px] text-slate-400">Diagramação de E-book Profissional • Modo Leitor</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={handleDownloadPDF}
                      disabled={isExportingPdf}
                      className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar PDF</span>
                    </button>

                    <button
                      onClick={() => setIsReaderOpen(false)}
                      className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Reader Page Content Area */}
                <div className="p-6 sm:p-10 overflow-y-auto flex-1 space-y-6 text-slate-100 font-sans">
                  
                  {/* PAGE 0: COVER */}
                  {readerChapter === 0 && (
                    <div
                      className="w-full max-w-md mx-auto aspect-[3/4] rounded-2xl p-8 flex flex-col justify-between text-white shadow-2xl relative overflow-hidden border border-white/10"
                      style={{ backgroundColor: generatedEbook.coverColorHex || '#0f172a' }}
                    >
                      {generatedEbook.coverImageUrl && (
                        <div className="absolute inset-0 z-0 opacity-40">
                          <img
                            src={generatedEbook.coverImageUrl}
                            alt="Capa do eBook"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/60 to-transparent"></div>
                        </div>
                      )}

                      <div className="relative z-10 flex justify-between items-center text-xs font-bold tracking-widest uppercase opacity-90 border-b border-white/20 pb-3">
                        <span className="bg-white/10 backdrop-blur-md px-2.5 py-1 rounded border border-white/10">FACILITLYING EBOOK</span>
                        <span className="text-sky-300">{generatedEbook.niche}</span>
                      </div>

                      <div className="relative z-10 space-y-4 my-auto text-center">
                        <h1 className="text-3xl font-black tracking-tight leading-tight text-white drop-shadow-md">
                          {generatedEbook.title}
                        </h1>
                        <p className="text-sm font-normal text-slate-200 opacity-90">
                          {generatedEbook.subtitle}
                        </p>
                      </div>

                      <div className="relative z-10 bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 shadow-lg">
                        <p className="text-xs uppercase tracking-wider opacity-80 font-semibold text-slate-300">Autor(a)</p>
                        <p className="text-base font-bold text-white">{generatedEbook.author}</p>
                      </div>
                    </div>
                  )}

                  {/* CHAPTER PAGES */}
                  {readerChapter > 0 && readerChapter <= generatedEbook.chapters.length && (() => {
                    const chap = generatedEbook.chapters[readerChapter - 1];
                    return (
                      <div className="max-w-2xl mx-auto space-y-6">
                        
                        {/* Chapter Banner */}
                        <div className="bg-slate-900 border border-sky-500/30 rounded-2xl p-6 text-center space-y-2 shadow-lg">
                          <span className="text-xs font-extrabold text-sky-400 uppercase tracking-widest">
                            Capítulo {chap.chapterNumber} de {generatedEbook.chapters.length}
                          </span>
                          <h2 className="text-2xl font-black text-white leading-tight">
                            {chap.title}
                          </h2>
                          <p className="text-xs text-slate-400 italic">
                            {chap.summary}
                          </p>
                        </div>

                        {/* Chapter Image */}
                        {chap.imageUrl && (
                          <div className="rounded-2xl overflow-hidden border border-slate-700 max-h-80 shadow-xl bg-slate-950">
                            <img
                              src={chap.imageUrl}
                              alt={chap.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        {/* Chapter Body Content */}
                        <div className="text-slate-200 text-base leading-relaxed whitespace-pre-line space-y-4 font-normal bg-slate-900/40 p-6 rounded-2xl border border-slate-800">
                          {chap.content}
                        </div>

                        {/* Key Takeaways */}
                        {chap.keyTakeaways && chap.keyTakeaways.length > 0 && (
                          <div className="p-6 rounded-2xl bg-sky-500/10 border border-sky-500/30 space-y-3">
                            <h4 className="text-sm font-bold text-sky-300 flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-sky-400" />
                              <span>Pontos-Chave Deste Capítulo</span>
                            </h4>
                            <ul className="space-y-2 text-slate-200 text-sm">
                              {chap.keyTakeaways.map((tk, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <span className="text-emerald-400 font-bold">✓</span>
                                  <span>{tk}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                      </div>
                    );
                  })()}

                </div>

                {/* Reader Footer Navigation */}
                <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0">
                  <button
                    onClick={() => setReaderChapter((prev) => Math.max(0, prev - 1))}
                    disabled={readerChapter === 0}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold disabled:opacity-40 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Anterior</span>
                  </button>

                  <span className="text-xs font-bold text-slate-400">
                    {readerChapter === 0 ? 'Capa do eBook' : `Capítulo ${readerChapter} / ${generatedEbook.chapters.length}`}
                  </span>

                  <button
                    onClick={() => setReaderChapter((prev) => Math.min(generatedEbook.chapters.length, prev + 1))}
                    disabled={readerChapter >= generatedEbook.chapters.length}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold disabled:opacity-40 transition-all"
                  >
                    <span>Próximo</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
