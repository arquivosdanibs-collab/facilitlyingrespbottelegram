import React, { useState, useEffect } from 'react';
import { SocialTemplate } from '../types';
import { api } from '../services/api';
import {
  Layers,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  X,
  Tag,
  Copy,
  BookOpen,
  Wand2,
  FileText,
  Loader2,
  ExternalLink
} from 'lucide-react';

interface TemplateGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate?: (template: SocialTemplate) => void;
}

export const TemplateGalleryModal: React.FC<TemplateGalleryModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  const [templates, setTemplates] = useState<SocialTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [isCreating, setIsCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Template Form State
  const [newTpl, setNewTpl] = useState({
    title: '',
    category: 'Lançamento',
    captionPattern: '',
    mediaType: 'image' as 'image' | 'video' | 'carousel',
    hashtagsStr: '#vendas, #ebook, #automacao',
    ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
    niche: 'Geral',
  });

  useEffect(() => {
    if (isOpen) {
      loadTemplates();
    }
  }, [isOpen]);

  const loadTemplates = async () => {
    setIsLoading(true);
    try {
      const data = await api.getSocialTemplates();
      setTemplates(data);
    } catch (err) {
      console.error('Failed to load templates:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTpl.title.trim() || !newTpl.captionPattern.trim()) {
      alert('Por favor, informe o título e o padrão da legenda.');
      return;
    }

    try {
      const hashtags = newTpl.hashtagsStr
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0)
        .map((t) => (t.startsWith('#') ? t : `#${t}`));

      const created = await api.createSocialTemplate({
        title: newTpl.title,
        category: newTpl.category,
        captionPattern: newTpl.captionPattern,
        mediaType: newTpl.mediaType,
        hashtags,
        ctaUrl: newTpl.ctaUrl,
        niche: newTpl.niche,
      });

      setTemplates([created, ...templates]);
      setIsCreating(false);
      setNewTpl({
        title: '',
        category: 'Lançamento',
        captionPattern: '',
        mediaType: 'image',
        hashtagsStr: '#vendas, #ebook, #automacao',
        ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
        niche: 'Geral',
      });
    } catch (err: any) {
      alert(err.message || 'Erro ao criar template.');
    }
  };

  const handleDeleteTemplate = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Deseja realmente excluir este template de post da sua galeria?')) return;
    try {
      await api.deleteSocialTemplate(id);
      setTemplates(templates.filter((t) => t.id !== id));
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir template.');
    }
  };

  const handleCopyCaption = (id: string, caption: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(caption);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isOpen) return null;

  const categories = ['todos', 'Lançamento', 'Engajamento', 'Prova Social', 'Conteúdo Educativo', 'Oferta Direta'];

  const filteredTemplates = templates.filter((t) => {
    return selectedCategory === 'todos' || t.category === selectedCategory;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[#0f172a] border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden text-left">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-gradient-to-r from-sky-500/20 to-indigo-500/20 text-sky-400 border border-sky-500/30">
              <Layers className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Galeria de Templates de Posts</h3>
              <p className="text-xs text-slate-400">Reutilize estruturas de legendas, ganchos e hashtags de alta conversão.</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {!isCreating && (
              <button
                onClick={() => setIsCreating(true)}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Template</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          
          {/* Create New Template View */}
          {isCreating ? (
            <form onSubmit={handleCreateTemplate} className="bg-slate-900/90 border border-slate-700 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-sky-400" />
                  <span>Cadastrar Novo Layout / Estrutura de Legenda</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Título do Template:</label>
                  <input
                    type="text"
                    value={newTpl.title}
                    onChange={(e) => setNewTpl({ ...newTpl, title: e.target.value })}
                    placeholder="Ex: 🚀 Lançamento de e-Book c/ WhatsApp"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-sky-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Categoria:</label>
                  <select
                    value={newTpl.category}
                    onChange={(e) => setNewTpl({ ...newTpl, category: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="Lançamento">Lançamento</option>
                    <option value="Engajamento">Engajamento</option>
                    <option value="Prova Social">Prova Social</option>
                    <option value="Conteúdo Educativo">Conteúdo Educativo</option>
                    <option value="Oferta Direta">Oferta Direta</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Formato de Mídia:</label>
                  <select
                    value={newTpl.mediaType}
                    onChange={(e) => setNewTpl({ ...newTpl, mediaType: e.target.value as any })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="image">Imagem Única</option>
                    <option value="carousel">Carrossel de Imagens</option>
                    <option value="video">Vídeo / Reel / Short</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Hashtags Padrão (separadas por vírgula):</label>
                  <input
                    type="text"
                    value={newTpl.hashtagsStr}
                    onChange={(e) => setNewTpl({ ...newTpl, hashtagsStr: e.target.value })}
                    placeholder="#vendas, #ebook, #altaperformance"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block text-slate-300 font-bold mb-1">Padrão da Legenda / Copywriting:</label>
                <p className="text-[11px] text-slate-400 mb-1.5">
                  Você pode usar marcadores como <span className="text-sky-300 font-mono">[NOME_DO_EBOOK]</span>, <span className="text-sky-300 font-mono">[BENEFÍCIO]</span>, <span className="text-sky-300 font-mono">[LINK_BIO]</span>.
                </p>
                <textarea
                  rows={5}
                  value={newTpl.captionPattern}
                  onChange={(e) => setNewTpl({ ...newTpl, captionPattern: e.target.value })}
                  placeholder="🔥 ATENÇÃO!\n\nConfira as melhores dicas para [OBJETIVO]...\n\n👉 Baixe o e-Book completo no link da Bio!"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-sky-500 font-sans"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all"
                >
                  Salvar Template
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
                <span className="text-xs text-slate-400 font-bold mr-1">Filtrar Categoria:</span>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-sky-600 text-white shadow-sm border border-sky-400/30'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                    }`}
                  >
                    {cat === 'todos' ? 'Todas as Categorias' : cat}
                  </button>
                ))}
              </div>

              {/* Templates List */}
              {isLoading ? (
                <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
                  <p className="text-xs font-semibold">Carregando galeria de templates...</p>
                </div>
              ) : filteredTemplates.length === 0 ? (
                <div className="p-10 text-center text-slate-400 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-3">
                  <FileText className="w-10 h-10 text-slate-600 mx-auto" />
                  <p className="text-sm font-semibold">Nenhum template encontrado nesta categoria.</p>
                  <button
                    onClick={() => setIsCreating(true)}
                    className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Criar Primeiro Template</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="bg-slate-900/80 border border-slate-700/80 hover:border-sky-500/50 rounded-xl p-4 flex flex-col justify-between space-y-3 transition-all shadow-md group"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[10px] font-bold">
                            {tpl.category}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono capitalize">
                            Mídia: {tpl.mediaType === 'image' ? 'Imagem' : tpl.mediaType === 'carousel' ? 'Carrossel' : 'Vídeo'}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors">
                          {tpl.title}
                        </h4>

                        <p className="text-xs text-slate-300 mt-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 whitespace-pre-line line-clamp-4 leading-relaxed font-sans">
                          {tpl.captionPattern}
                        </p>

                        {tpl.hashtags && tpl.hashtags.length > 0 && (
                          <div className="mt-2 text-[10px] text-sky-400 font-mono truncate">
                            {tpl.hashtags.join(' ')}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-800 pt-2.5 mt-2">
                        <div className="flex items-center space-x-1.5">
                          <button
                            onClick={(e) => handleCopyCaption(tpl.id, tpl.captionPattern, e)}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                            title="Copiar Legenda"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span className="text-[10px]">{copiedId === tpl.id ? 'Copiado!' : 'Copiar'}</span>
                          </button>

                          <button
                            onClick={(e) => handleDeleteTemplate(tpl.id, e)}
                            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                            title="Excluir Template"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {onSelectTemplate && (
                          <button
                            onClick={() => {
                              onSelectTemplate(tpl);
                              onClose();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                            <span>Usar Este Template</span>
                          </button>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </>
          )}

        </div>

      </div>
    </div>
  );
};
