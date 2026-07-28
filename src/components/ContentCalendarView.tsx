import React, { useState, useEffect } from 'react';
import { ScheduledPost, SocialTemplate } from '../types';
import { api } from '../services/api';
import { TemplateGalleryModal } from './TemplateGalleryModal';
import {
  Calendar as CalendarIcon,
  Plus,
  Sparkles,
  Instagram,
  Video,
  Facebook,
  Linkedin,
  Youtube,
  Clock,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Film,
  Layers,
  Trash2,
  Send,
  Edit2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Wand2,
  X,
  ExternalLink,
  Tag,
  TrendingUp,
  Loader2,
  Eye,
  Flame,
  FileText
} from 'lucide-react';

export const ContentCalendarView: React.FC = () => {
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [networkFilter, setNetworkFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<string>('todos');
  
  // Current Month Navigation for Calendar Grid
  const [currentDate, setCurrentDate] = useState(new Date());

  // Modal States
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isTemplateGalleryOpen, setIsTemplateGalleryOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<ScheduledPost | null>(null);
  const [selectedPostDetail, setSelectedPostDetail] = useState<ScheduledPost | null>(null);

  // Form State for Manual Post Creation / Editing
  const [formData, setFormData] = useState({
    title: '',
    caption: '',
    mediaUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image' as 'image' | 'video' | 'carousel',
    networks: ['instagram'] as ('instagram' | 'tiktok' | 'facebook' | 'youtube' | 'linkedin')[],
    scheduledDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    niche: 'Saúde & Alta Performance',
    hashtagsStr: '#altaperformance, #foco, #ebook',
    ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
    status: 'scheduled' as 'scheduled' | 'draft',
  });

  // AI Generator Form State
  const [aiTopic, setAiTopic] = useState('');
  const [aiNiche, setAiNiche] = useState('Saúde & Alta Performance');
  const [aiNetwork, setAiNetwork] = useState('instagram');
  const [aiMediaType, setAiMediaType] = useState('image');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const data = await api.getScheduledPosts();
      setPosts(data);
    } catch (err) {
      console.error('Error loading scheduled posts:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreateModal = (postToEdit?: ScheduledPost) => {
    if (postToEdit) {
      setEditingPost(postToEdit);
      setFormData({
        title: postToEdit.title,
        caption: postToEdit.caption,
        mediaUrl: postToEdit.mediaUrl || '',
        mediaType: postToEdit.mediaType,
        networks: postToEdit.networks,
        scheduledDate: new Date(postToEdit.scheduledDate).toISOString().slice(0, 16),
        niche: postToEdit.niche || 'Geral',
        hashtagsStr: (postToEdit.hashtags || []).join(', '),
        ctaUrl: postToEdit.ctaUrl || 'https://kiwify.app/m/facilitlying-ebook',
        status: postToEdit.status === 'draft' ? 'draft' : 'scheduled',
      });
    } else {
      setEditingPost(null);
      setFormData({
        title: '',
        caption: '',
        mediaUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
        mediaType: 'image',
        networks: ['instagram'],
        scheduledDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
        niche: 'Saúde & Alta Performance',
        hashtagsStr: '#altaperformance, #foco, #ebook',
        ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
        status: 'scheduled',
      });
    }
    setIsNewModalOpen(true);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.caption.trim()) {
      alert('Por favor preencha o título e a legenda do post.');
      return;
    }

    const hashtagsArr = formData.hashtagsStr
      .split(',')
      .map((h) => h.trim())
      .filter((h) => h.length > 0)
      .map((h) => (h.startsWith('#') ? h : `#${h}`));

    const payload = {
      title: formData.title,
      caption: formData.caption,
      mediaUrl: formData.mediaUrl,
      mediaType: formData.mediaType,
      networks: formData.networks,
      scheduledDate: new Date(formData.scheduledDate).toISOString(),
      niche: formData.niche,
      hashtags: hashtagsArr,
      ctaUrl: formData.ctaUrl,
      status: formData.status,
    };

    try {
      if (editingPost) {
        await api.updateScheduledPost(editingPost.id, payload);
      } else {
        await api.createScheduledPost(payload);
      }
      setIsNewModalOpen(false);
      loadPosts();
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar agendamento.');
    }
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm('Tem certeza que deseja cancelar este post agendado?')) return;
    try {
      await api.deleteScheduledPost(id);
      if (selectedPostDetail?.id === id) setSelectedPostDetail(null);
      loadPosts();
    } catch (err: any) {
      alert(err.message || 'Erro ao excluir post.');
    }
  };

  const handlePublishNow = async (id: string) => {
    try {
      await api.publishPostNow(id);
      alert('🚀 Post publicado com sucesso nas redes sociais selecionadas!');
      loadPosts();
    } catch (err: any) {
      alert(err.message || 'Erro ao publicar post.');
    }
  };

  const handleGenerateWithAi = async () => {
    if (!aiTopic.trim()) {
      alert('Informe o tema ou tópico do post.');
      return;
    }
    setIsGeneratingAi(true);
    try {
      const res = await api.generateAiPost({
        topic: aiTopic,
        niche: aiNiche,
        network: aiNetwork,
        mediaType: aiMediaType,
      });

      // Populate new post form with AI suggestions
      setFormData({
        title: res.title,
        caption: res.caption,
        mediaUrl: res.mediaUrl,
        mediaType: res.mediaType,
        networks: [aiNetwork as any],
        scheduledDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
        niche: aiNiche,
        hashtagsStr: res.hashtags.join(', '),
        ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
        status: 'scheduled',
      });

      setIsAiModalOpen(false);
      setIsNewModalOpen(true);
      setEditingPost(null);
    } catch (err: any) {
      alert(err.message || 'Erro ao gerar post com Gemini AI.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Engagement Level visual indicator helper for past/published posts
  const getEngagementLevelInfo = (post: ScheduledPost) => {
    if (post.status !== 'published' || !post.engagementStats) return null;
    const { likes = 0, comments = 0, shares = 0, clicks = 0, engagementLevel } = post.engagementStats;
    const score = likes + (comments * 2) + (shares * 3) + clicks;
    let level = engagementLevel;
    if (!level) {
      level = score >= 100 ? 'high' : score >= 30 ? 'medium' : 'low';
    }
    if (level === 'high') {
      return {
        label: '🔥 Alto Engajamento',
        colorClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        badgeText: '🔥 Alto',
        score
      };
    }
    if (level === 'medium') {
      return {
        label: '📈 Médio Engajamento',
        colorClass: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        badgeText: '📈 Médio',
        score
      };
    }
    return {
      label: '📉 Baixo Engajamento',
      colorClass: 'bg-slate-800 text-slate-400 border-slate-700',
      badgeText: '📉 Baixo',
      score
    };
  };

  const handleSelectTemplate = (template: SocialTemplate) => {
    setFormData({
      ...formData,
      title: template.title,
      caption: template.captionPattern,
      mediaType: template.mediaType,
      hashtagsStr: template.hashtags.join(', '),
      ctaUrl: template.ctaUrl || formData.ctaUrl,
      niche: template.niche || formData.niche,
    });
    setIsNewModalOpen(true);
  };

  const handleSaveAsTemplate = async () => {
    if (!formData.title || !formData.caption) {
      alert('Preencha pelo menos o título e a legenda do post.');
      return;
    }
    try {
      const hashtags = formData.hashtagsStr.split(',').map(s => s.trim()).filter(Boolean);
      await api.createSocialTemplate({
        title: formData.title,
        category: 'Geral',
        captionPattern: formData.caption,
        mediaType: formData.mediaType,
        hashtags,
        ctaUrl: formData.ctaUrl,
        niche: formData.niche,
      });
      alert('🎉 Post salvo com sucesso na Galeria de Templates!');
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar template.');
    }
  };

  const toggleNetworkInForm = (net: 'instagram' | 'tiktok' | 'facebook' | 'youtube' | 'linkedin') => {
    if (formData.networks.includes(net)) {
      if (formData.networks.length === 1) return; // Keep at least one
      setFormData({ ...formData, networks: formData.networks.filter((n) => n !== net) });
    } else {
      setFormData({ ...formData, networks: [...formData.networks, net] });
    }
  };

  // Filter posts
  const filteredPosts = posts.filter((p) => {
    const matchesNetwork = networkFilter === 'todos' || p.networks.includes(networkFilter as any);
    const matchesStatus = statusFilter === 'todos' || p.status === statusFilter;
    return matchesNetwork && matchesStatus;
  });

  // Calendar Date Math
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const renderNetworkIcon = (net: string) => {
    switch (net) {
      case 'instagram': return <Instagram className="w-3.5 h-3.5 text-pink-400" />;
      case 'tiktok': return <Video className="w-3.5 h-3.5 text-cyan-400" />;
      case 'facebook': return <Facebook className="w-3.5 h-3.5 text-blue-400" />;
      case 'linkedin': return <Linkedin className="w-3.5 h-3.5 text-sky-400" />;
      case 'youtube': return <Youtube className="w-3.5 h-3.5 text-red-400" />;
      default: return null;
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return (
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold inline-flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Publicado
          </span>
        );
      case 'scheduled':
        return (
          <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[10px] font-bold inline-flex items-center gap-1">
            <Clock className="w-3 h-3 text-sky-400" /> Agendado
          </span>
        );
      case 'draft':
        return (
          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-bold inline-flex items-center gap-1">
            Rascunho
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Control Bar */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-gradient-to-r from-sky-500/20 to-indigo-500/20 text-sky-400 border border-sky-500/30">
              <CalendarIcon className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">Calendário do Gestor de Mídias</h2>
              <p className="text-xs text-slate-400">Planeje, agende visualmente e publique conteúdos automáticos para atrair leads no WhatsApp.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Templates Gallery Button */}
          <button
            onClick={() => setIsTemplateGalleryOpen(true)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            <Layers className="w-4 h-4 text-sky-400" />
            <span>Usar Template</span>
          </button>

          {/* AI Creator Button */}
          <button
            onClick={() => setIsAiModalOpen(true)}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Gerar Post c/ Gemini AI</span>
          </button>

          {/* New Post Button */}
          <button
            onClick={() => handleOpenCreateModal()}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Agendamento</span>
          </button>
        </div>
      </div>

      <TemplateGalleryModal
        isOpen={isTemplateGalleryOpen}
        onClose={() => setIsTemplateGalleryOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      {/* Filters & View Switches */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
        
        {/* Network & Status Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1.5 bg-slate-800/80 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={networkFilter}
              onChange={(e) => setNetworkFilter(e.target.value)}
              className="bg-transparent text-slate-200 text-xs focus:outline-none"
            >
              <option value="todos" className="bg-slate-900">Todas as Redes</option>
              <option value="instagram" className="bg-slate-900">Instagram</option>
              <option value="tiktok" className="bg-slate-900">TikTok</option>
              <option value="facebook" className="bg-slate-900">Facebook</option>
              <option value="linkedin" className="bg-slate-900">LinkedIn</option>
              <option value="youtube" className="bg-slate-900">YouTube</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-800/80 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-slate-200 text-xs focus:outline-none"
            >
              <option value="todos" className="bg-slate-900">Todos os Status</option>
              <option value="scheduled" className="bg-slate-900">Agendados</option>
              <option value="published" className="bg-slate-900">Publicados</option>
              <option value="draft" className="bg-slate-900">Rascunhos</option>
            </select>
          </div>
        </div>

        {/* View Mode Toggle Button Group */}
        <div className="flex items-center space-x-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700 self-end sm:self-auto">
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'calendar'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>Grade Mensal</span>
          </button>

          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewMode === 'list'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Feed / Lista</span>
          </button>
        </div>

      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-3 bg-[#1e293b]/50 border border-slate-700/50 rounded-2xl">
          <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
          <p className="text-xs font-semibold">Carregando calendário de publicações...</p>
        </div>
      ) : viewMode === 'calendar' ? (
        
        /* CALENDAR MONTHLY GRID VIEW */
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-5 space-y-4 shadow-xl">
          
          {/* Calendar Header Navigation */}
          <div className="flex items-center justify-between border-b border-slate-700/80 pb-4">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <span>{monthNames[month]} {year}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-normal border border-slate-700">
                {filteredPosts.length} post(s)
              </span>
            </h3>

            <div className="flex items-center space-x-2">
              <button
                onClick={prevMonth}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
              >
                Hoje
              </button>
              <button
                onClick={nextMonth}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <div>Dom</div>
            <div>Seg</div>
            <div>Ter</div>
            <div>Qua</div>
            <div>Qui</div>
            <div>Sex</div>
            <div>Sáb</div>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Empty boxes before month start */}
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty_${i}`} className="min-h-[100px] rounded-xl bg-slate-900/30 border border-slate-800/40 opacity-30" />
            ))}

            {/* Days of month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const dateObj = new Date(year, month, dayNum);
              const isToday =
                new Date().getDate() === dayNum &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

              // Find posts for this day
              const dayPosts = filteredPosts.filter((p) => {
                const pDate = new Date(p.scheduledDate);
                return (
                  pDate.getDate() === dayNum &&
                  pDate.getMonth() === month &&
                  pDate.getFullYear() === year
                );
              });

              return (
                <div
                  key={`day_${dayNum}`}
                  className={`min-h-[105px] p-2 rounded-xl border flex flex-col justify-between transition-all group ${
                    isToday
                      ? 'bg-sky-950/30 border-sky-500/50 shadow-inner'
                      : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                        isToday ? 'bg-sky-500 text-white' : 'text-slate-400 group-hover:text-white'
                      }`}
                    >
                      {dayNum}
                    </span>
                    {dayPosts.length > 0 && (
                      <span className="text-[10px] text-slate-500 font-mono">
                        {dayPosts.length} post{dayPosts.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  {/* Day Posts List */}
                  <div className="space-y-1.5 my-1 overflow-y-auto max-h-[90px] scrollbar-thin">
                    {dayPosts.map((post) => {
                      const engInfo = getEngagementLevelInfo(post);
                      return (
                        <div
                          key={post.id}
                          onClick={() => setSelectedPostDetail(post)}
                          className={`p-1.5 rounded-lg border text-left cursor-pointer transition-all hover:scale-[1.02] ${
                            post.status === 'published'
                              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                              : post.status === 'scheduled'
                              ? 'bg-sky-950/40 border-sky-500/30 text-sky-200'
                              : 'bg-slate-800/80 border-slate-700 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <div className="flex items-center space-x-1">
                              {post.networks.map((net) => (
                                <React.Fragment key={net}>{renderNetworkIcon(net)}</React.Fragment>
                              ))}
                            </div>
                            <span className="text-[9px] font-mono opacity-80">
                              {new Date(post.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-[10px] font-semibold truncate leading-tight">{post.title}</p>
                          {engInfo && (
                            <div className="mt-1">
                              <span className={`text-[8px] font-bold px-1 py-0.2 rounded border ${engInfo.colorClass}`}>
                                {engInfo.badgeText}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Add icon on hover */}
                  <button
                    onClick={() => {
                      const selectedIso = new Date(year, month, dayNum, 14, 0).toISOString().slice(0, 16);
                      setFormData({ ...formData, scheduledDate: selectedIso });
                      handleOpenCreateModal();
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-sky-400 hover:underline font-semibold flex items-center justify-center gap-0.5 pt-1"
                  >
                    <Plus className="w-3 h-3" /> Agendar
                  </button>
                </div>
              );
            })}
          </div>

        </div>
      ) : (
        
        /* TIMELINE / FEED LIST VIEW */
        <div className="space-y-3">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="bg-[#1e293b] border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-lg hover:border-slate-600 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="flex items-start space-x-4">
                
                {/* Media Thumbnail */}
                {post.mediaUrl && (
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                    <img src={post.mediaUrl} alt={post.title} className="w-full h-full object-cover" />
                    <div className="absolute bottom-1 right-1 p-1 rounded bg-slate-900/80 backdrop-blur text-white">
                      {post.mediaType === 'video' ? (
                        <Film className="w-3 h-3 text-cyan-400" />
                      ) : post.mediaType === 'carousel' ? (
                        <Layers className="w-3 h-3 text-purple-400" />
                      ) : (
                        <ImageIcon className="w-3 h-3 text-emerald-400" />
                      )}
                    </div>
                  </div>
                )}

                {/* Post Info */}
                <div className="space-y-1.5 text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    {renderStatusBadge(post.status)}
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {new Date(post.scheduledDate).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-semibold border border-slate-700">
                      {post.niche}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-white">{post.title}</h3>
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{post.caption}</p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[10px] text-slate-400 font-bold">Redes:</span>
                      {post.networks.map((net) => (
                        <span key={net} className="p-1 rounded bg-slate-800 border border-slate-700" title={net}>
                          {renderNetworkIcon(net)}
                        </span>
                      ))}
                    </div>

                    {post.hashtags && post.hashtags.length > 0 && (
                      <div className="text-[10px] text-sky-400 font-mono truncate max-w-xs">
                        {post.hashtags.slice(0, 3).join(' ')}
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Actions & Engagement Stats */}
              <div className="flex flex-col sm:flex-row md:flex-col items-end justify-between gap-3 w-full md:w-auto border-t md:border-t-0 border-slate-800 pt-3 md:pt-0">
                {post.status === 'published' && post.engagementStats && (() => {
                  const eng = getEngagementLevelInfo(post);
                  return (
                    <div className="flex flex-col items-end gap-1.5">
                      {eng && (
                        <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold inline-flex items-center gap-1 ${eng.colorClass}`}>
                          {eng.label}
                        </span>
                      )}
                      <div className="flex items-center space-x-3 text-[11px] text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
                        <span title="Curtidas" className="text-pink-400 font-bold">❤️ {post.engagementStats.likes || 0}</span>
                        <span title="Comentários" className="text-sky-400 font-bold">💬 {post.engagementStats.comments || 0}</span>
                        <span title="Clicks no Link" className="text-emerald-400 font-bold">🖱️ {post.engagementStats.clicks || 0}</span>
                      </div>
                    </div>
                  );
                })()}

                <div className="flex items-center space-x-2">
                  {post.status !== 'published' && (
                    <button
                      onClick={() => handlePublishNow(post.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                      title="Publicar agora em todas as redes"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Publicar Agora</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleOpenCreateModal(post)}
                    className="p-2 text-slate-400 hover:text-sky-300 hover:bg-slate-800 rounded-lg transition-colors"
                    title="Editar Post"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDeletePost(post.id)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                    title="Excluir Post"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          ))}

          {filteredPosts.length === 0 && (
            <div className="p-12 text-center text-slate-400 bg-[#1e293b] border border-slate-700 rounded-2xl space-y-3">
              <CalendarIcon className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold">Nenhum post agendado para o filtro selecionado.</p>
              <button
                onClick={() => handleOpenCreateModal()}
                className="px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Criar Primeiro Agendamento</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* CREATE / EDIT POST MODAL */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#1e293b] border border-slate-700 rounded-2xl max-w-xl w-full p-6 space-y-5 text-left shadow-2xl relative my-8">
            
            <button
              onClick={() => setIsNewModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-between border-b border-slate-700 pb-3">
              <div className="flex items-center space-x-2">
                <CalendarIcon className="w-5 h-5 text-sky-400" />
                <h3 className="text-lg font-bold text-white">
                  {editingPost ? 'Editar Agendamento' : 'Novo Agendamento de Mídia Social'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsTemplateGalleryOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-xs font-bold transition-all cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Usar Template</span>
              </button>
            </div>

            <form onSubmit={handleSavePost} className="space-y-4">
              
              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-200">Título Interno do Post:</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Lançamento do eBook Guia de Foco Matinal"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* Target Networks Multiselect */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-200">Publicar nas Seguintes Redes:</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'instagram', label: 'Instagram', icon: <Instagram className="w-3.5 h-3.5 text-pink-400" /> },
                    { id: 'tiktok', label: 'TikTok', icon: <Video className="w-3.5 h-3.5 text-cyan-400" /> },
                    { id: 'facebook', label: 'Facebook', icon: <Facebook className="w-3.5 h-3.5 text-blue-400" /> },
                    { id: 'linkedin', label: 'LinkedIn', icon: <Linkedin className="w-3.5 h-3.5 text-sky-400" /> },
                    { id: 'youtube', label: 'YouTube Shorts', icon: <Youtube className="w-3.5 h-3.5 text-red-400" /> },
                  ].map((net) => {
                    const isSelected = formData.networks.includes(net.id as any);
                    return (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => toggleNetworkInForm(net.id as any)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-sky-500/20 border-sky-500 text-sky-200 shadow-sm'
                            : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        {net.icon}
                        <span>{net.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Caption */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-200">Legenda / Copy do Post:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Escreva a legenda com emojis, quebras de linha e a call to action para o WhatsApp..."
                  value={formData.caption}
                  onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500 leading-relaxed"
                />
              </div>

              {/* Date & Media Type Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-200">Data e Horário do Disparo:</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-200">Formato de Mídia:</label>
                  <select
                    value={formData.mediaType}
                    onChange={(e) => setFormData({ ...formData, mediaType: e.target.value as any })}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
                  >
                    <option value="image">Imagem Estática</option>
                    <option value="video">Vídeo Curto / Reels / TikTok</option>
                    <option value="carousel">Carrossel de Imagens</option>
                  </select>
                </div>
              </div>

              {/* Media URL & Hashtags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-200">URL da Imagem ou Capa:</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.mediaUrl}
                    onChange={(e) => setFormData({ ...formData, mediaUrl: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-200">Hashtags (separadas por vírgula):</label>
                  <input
                    type="text"
                    placeholder="#altaperformance, #foco, #ebook"
                    value={formData.hashtagsStr}
                    onChange={(e) => setFormData({ ...formData, hashtagsStr: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-700/80">
                <button
                  type="button"
                  onClick={handleSaveAsTemplate}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Salvar este layout e legenda para reutilizar depois"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>Salvar p/ Galeria</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsNewModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{editingPost ? 'Salvar Alterações' : 'Confirmar Agendamento'}</span>
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* GEMINI AI POST GENERATOR MODAL */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#1e293b] border border-sky-500/40 rounded-2xl max-w-lg w-full p-6 space-y-5 text-left shadow-2xl relative my-8">
            
            <button
              onClick={() => setIsAiModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2.5 border-b border-slate-700 pb-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">Gerador de Posts com Gemini AI</h3>
                <p className="text-xs text-slate-400">A IA cria título, legenda, hashtags e horário estratégico de postagem.</p>
              </div>
            </div>

            <div className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-200">Tema ou Tópico Principal do Post:</label>
                <input
                  type="text"
                  placeholder="Ex: 5 hábitos matinais para dobrar a energia e foco sem café"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-200">Nicho de Atuação:</label>
                  <select
                    value={aiNiche}
                    onChange={(e) => setAiNiche(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
                  >
                    <option value="Saúde & Alta Performance">Saúde & Alta Performance</option>
                    <option value="Foco & Disciplina">Foco & Disciplina</option>
                    <option value="Tecnologia & Vendas">Tecnologia & Vendas</option>
                    <option value="Finanças & Investimentos">Finanças & Investimentos</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-200">Rede de Destino:</label>
                  <select
                    value={aiNetwork}
                    onChange={(e) => setAiNetwork(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-sky-500"
                  >
                    <option value="instagram">Instagram (Feed/Reels)</option>
                    <option value="tiktok">TikTok Video</option>
                    <option value="facebook">Facebook Group/Page</option>
                    <option value="linkedin">LinkedIn Post</option>
                  </select>
                </div>

              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-700/80">
                <button
                  type="button"
                  onClick={() => setIsAiModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                >
                  Cancelar
                </button>

                <button
                  onClick={handleGenerateWithAi}
                  disabled={isGeneratingAi || !aiTopic.trim()}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {isGeneratingAi ? (
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                  ) : (
                    <Wand2 className="w-4 h-4 text-amber-300" />
                  )}
                  <span>{isGeneratingAi ? 'Gerando com Gemini...' : 'Gerar Post com IA'}</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* DETAIL DRAWER / POPUP */}
      {selectedPostDetail && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1e293b] border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 text-left shadow-2xl relative">
            <button
              onClick={() => setSelectedPostDetail(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2">
              {renderStatusBadge(selectedPostDetail.status)}
              <span className="text-xs text-slate-400 font-mono">
                {new Date(selectedPostDetail.scheduledDate).toLocaleString('pt-BR')}
              </span>
            </div>

            <h3 className="text-base font-bold text-white">{selectedPostDetail.title}</h3>

            {selectedPostDetail.mediaUrl && (
              <div className="w-full h-48 rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                <img src={selectedPostDetail.mediaUrl} alt="" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-2">
              <p className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">{selectedPostDetail.caption}</p>
              {selectedPostDetail.hashtags && (
                <p className="text-[11px] text-sky-400 font-mono">{selectedPostDetail.hashtags.join(' ')}</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center space-x-1.5">
                {selectedPostDetail.networks.map((net) => (
                  <span key={net} className="p-1.5 rounded bg-slate-800 border border-slate-700">
                    {renderNetworkIcon(net)}
                  </span>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                {selectedPostDetail.status !== 'published' && (
                  <button
                    onClick={() => {
                      const id = selectedPostDetail.id;
                      setSelectedPostDetail(null);
                      handlePublishNow(id);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publicar Agora</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedPostDetail(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
