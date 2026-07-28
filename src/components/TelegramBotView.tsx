import React, { useState, useEffect, useRef } from 'react';
import { TelegramBotConfig, TelegramSimulationMessage, TelegramInlineButton } from '../types';
import { api } from '../services/api';
import {
  Send,
  Bot,
  Zap,
  CheckCircle2,
  FileText,
  ShoppingBag,
  Plus,
  Trash2,
  Loader2,
  ExternalLink,
  Copy,
  Check,
  Smartphone,
  Sparkles,
  Link as LinkIcon,
  HelpCircle,
  Download,
  MessageCircle,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  RefreshCw,
  QrCode
} from 'lucide-react';

export const TelegramBotView: React.FC = () => {
  const [config, setConfig] = useState<TelegramBotConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null);

  // Simulator State
  const [chatMessages, setChatMessages] = useState<TelegramSimulationMessage[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Active Tab inside Telegram view
  const [activeTab, setActiveTab] = useState<'simulator' | 'settings' | 'buttons' | 'qualification'>('simulator');

  useEffect(() => {
    loadConfig();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const loadConfig = async () => {
    setIsLoading(true);
    try {
      const data = await api.getTelegramConfig();
      if (data && data.customKeyboards && !data.customKeyboards.includes('📋 Iniciar Funil')) {
        data.customKeyboards = ['📋 Iniciar Funil', ...data.customKeyboards];
      }
      if (data) {
        setConfig(data);
        initSimulatorChat(data);
      } else {
        throw new Error('Sem dados retornados');
      }
    } catch (err) {
      console.error('Erro ao carregar configurações do Telegram Bot:', err);
      const fallbackConfig: TelegramBotConfig = {
        botToken: '7890123456:AAF_TelegramBotTokenExemploXYZ',
        botUsername: 'FacilitlyingSalesBot',
        welcomeMessage: 'Olá! Sou o assistente de vendas no Telegram. 🚀 Como posso te ajudar hoje?',
        defaultPlatform: 'kiwify',
        kiwifyLink: 'https://pay.kiwify.com.br/exemplo',
        hotmartLink: 'https://hotm.art/exemplo',
        caktoLink: 'https://cakto.com.br/exemplo',
        pdfSampleUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        pdfSampleName: 'Amostra_Gratuita_Metodo.pdf',
        customKeyboards: ['📋 Iniciar Funil', '🛒 Ver Oferta VIP', '📄 Receber PDF Grátis', '💬 Falar com Suporte'],
        inlineButtons: [
          { id: 'b1', label: '🚀 Comprar na Kiwify (R$ 97)', action: 'buy_kiwify', url: 'https://pay.kiwify.com.br/exemplo' },
          { id: 'b2', label: '📄 Baixar PDF Amostra', action: 'send_pdf' },
          { id: 'b3', label: '💬 Falar no WhatsApp', action: 'custom' }
        ],
        bypassTiledesk: true,
        webhookUrl: `${window.location.origin}/api/telegram/webhook`,
        qualificationQuestions: [
          {
            id: 'q1',
            stepNumber: 1,
            question: 'Qual é o seu objetivo principal hoje?',
            options: [
              { label: 'Aumentar Vendas com IA', nextStep: 2 },
              { label: 'Automatizar Redes Sociais', nextStep: 2 }
            ]
          },
          {
            id: 'q2',
            stepNumber: 2,
            question: 'Qual plataforma de checkout você utiliza?',
            options: [
              { label: 'Kiwify', nextStep: 3 },
              { label: 'Hotmart / Cakto', nextStep: 3 }
            ]
          },
          {
            id: 'q3',
            stepNumber: 3,
            question: 'Pronto para receber sua amostra em PDF e desconto VIP?',
            options: [
              { label: 'Sim! Quero ver a Oferta', nextStep: 4 }
            ]
          }
        ]
      };
      setConfig(fallbackConfig);
      initSimulatorChat(fallbackConfig);
    } finally {
      setIsLoading(false);
    }
  };

  const initSimulatorChat = (cfg: TelegramBotConfig) => {
    setChatMessages([
      {
        id: 'init_bot',
        sender: 'bot',
        text: cfg.welcomeMessage || 'Olá! Sou o assistente oficial de vendas no Telegram. 🚀 Como posso te ajudar hoje?',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        inlineButtons: cfg.inlineButtons || []
      }
    ]);
  };

  const [isRegisteringWebhook, setIsRegisteringWebhook] = useState(false);
  const [registerResult, setRegisterResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleRegisterWebhook = async () => {
    if (!config?.botToken) {
      setRegisterResult({ success: false, message: 'Por favor, preencha o Bot Token acima antes de registrar o webhook.' });
      return;
    }
    setIsRegisteringWebhook(true);
    setRegisterResult(null);
    try {
      const res = await api.setTelegramWebhook(config.botToken, config.webhookUrl);
      setRegisterResult(res);
      if (res.success) {
        setTestResult({ success: true, message: res.message, botUsername: config.botUsername || '' });
      }
    } catch (err: any) {
      setRegisterResult({ success: false, message: err.message || 'Erro ao registrar webhook no Telegram' });
    } finally {
      setIsRegisteringWebhook(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!config) return;
    setIsSaving(true);
    setSaveSuccessNotice(null);
    try {
      const updated = await api.updateTelegramConfig(config);
      setConfig(updated);

      // Attempt to set webhook with Telegram if token exists
      if (updated.botToken && updated.webhookUrl) {
        try {
          const webhookRes = await api.setTelegramWebhook(updated.botToken, updated.webhookUrl);
          if (webhookRes.success) {
            setSaveSuccessNotice('✅ Configurações salvas e Webhook CONECTADO com sucesso ao Telegram API!');
          } else {
            setSaveSuccessNotice(`✅ Configurações salvas. Nota sobre Webhook: ${webhookRes.message}`);
          }
        } catch (e) {
          setSaveSuccessNotice('✅ Configurações salvas no servidor!');
        }
      } else {
        setSaveSuccessNotice('✅ Configurações e Funil do Telegram salvos com sucesso no servidor!');
      }

      setTimeout(() => setSaveSuccessNotice(null), 5000);
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar configurações.');
    } finally {
      setIsSaving(false);
    }
  };

  const startFunnelInSimulator = () => {
    setActiveTab('simulator');
    setTimeout(() => {
      handleSendMessage('iniciar funil');
    }, 100);
  };

  const addQuestionStep = () => {
    if (!config) return;
    const nextStepNum = config.qualificationQuestions.length + 1;
    const newQ = {
      id: `q_${Date.now()}`,
      stepNumber: nextStepNum,
      question: `Etapa ${nextStepNum}: Qual é a sua maior dúvida ou preferência?`,
      options: [
        { label: 'Opção A (Avançar)', nextStep: nextStepNum + 1 },
        { label: 'Opção B (Avançar)', nextStep: nextStepNum + 1 }
      ]
    };
    setConfig({
      ...config,
      qualificationQuestions: [...config.qualificationQuestions, newQ]
    });
  };

  const removeQuestionStep = (qIdx: number) => {
    if (!config) return;
    const updated = config.qualificationQuestions.filter((_, i) => i !== qIdx).map((q, i) => ({
      ...q,
      stepNumber: i + 1
    }));
    setConfig({
      ...config,
      qualificationQuestions: updated
    });
  };

  const addOptionToQuestion = (qIdx: number) => {
    if (!config) return;
    const updated = [...config.qualificationQuestions];
    updated[qIdx].options.push({
      label: 'Nova Opção de Resposta',
      nextStep: updated[qIdx].stepNumber + 1
    });
    setConfig({
      ...config,
      qualificationQuestions: updated
    });
  };

  const removeOptionFromQuestion = (qIdx: number, oIdx: number) => {
    if (!config) return;
    const updated = [...config.qualificationQuestions];
    updated[qIdx].options = updated[qIdx].options.filter((_, i) => i !== oIdx);
    setConfig({
      ...config,
      qualificationQuestions: updated
    });
  };

  const handleTestWebhook = async () => {
    setIsTestingWebhook(true);
    setTestResult(null);
    try {
      const res = await api.testTelegramWebhook();
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'Erro ao testar webhook' });
    } finally {
      setIsTestingWebhook(false);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMsg;
    if (!text.trim() || isSimulating) return;

    const userMsgObj: TelegramSimulationMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsgObj]);
    if (!textToSend) setInputMsg('');
    setIsSimulating(true);

    try {
      const res = await api.simulateTelegramMessage(text);
      setChatMessages(prev => [...prev, res.replyMessage]);
    } catch (err) {
      setChatMessages(prev => [
        ...prev,
        {
          id: `bot_err_${Date.now()}`,
          sender: 'bot',
          text: 'Ops! Ocorreu um erro ao processar sua solicitação no Bot do Telegram.',
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleInlineButtonClick = (btn: TelegramInlineButton) => {
    if (btn.url) {
      window.open(btn.url, '_blank', 'noopener,noreferrer');
    } else {
      handleSendMessage(`[Clique] ${btn.label}`);
    }
  };

  const handleCopyWebhook = () => {
    if (config?.webhookUrl) {
      navigator.clipboard.writeText(config.webhookUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const addInlineButton = () => {
    if (!config) return;
    const newBtn: TelegramInlineButton = {
      id: `b_${Date.now()}`,
      label: 'Novo Botão de Ação',
      action: 'buy_kiwify',
      url: config.kiwifyLink
    };
    setConfig({
      ...config,
      inlineButtons: [...config.inlineButtons, newBtn]
    });
  };

  const removeInlineButton = (id: string) => {
    if (!config) return;
    setConfig({
      ...config,
      inlineButtons: config.inlineButtons.filter(b => b.id !== id)
    });
  };

  if (isLoading || !config) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3 bg-[#1e293b] rounded-2xl border border-slate-700">
        <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
        <span className="text-xs text-slate-400 font-medium">
          Carregando módulo do Bot do Telegram Conversão...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Banner Top Overview */}
      <div className="bg-gradient-to-r from-sky-900/50 via-slate-800 to-blue-900/50 border border-sky-500/30 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-bold">
            <Send className="w-3.5 h-3.5 text-sky-400" />
            <span>Telegram Sales Bot Engine Direct</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Bot Oficial do Telegram para Venda Direta & Envio de PDFs
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Seu bot autônomo no Telegram atua diretamente na qualificação e conversão sem intermediários. Envia amostras em PDF, apresenta ofertas interativas com Botões Inline e direciona o cliente direto para o checkout da Kiwify, Hotmart ou Cakto.
          </p>
        </div>

        {/* Toggle Bypass Tiledesk Switch */}
        <div className="bg-slate-900/90 border border-slate-700/80 p-4 rounded-xl shrink-0 space-y-2 text-center md:text-right">
          <span className="block text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
            Modo de Operação
          </span>
          <button
            onClick={() => setConfig({ ...config, bypassTiledesk: !config.bypassTiledesk })}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border cursor-pointer ${
              config.bypassTiledesk
                ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-600/30'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {config.bypassTiledesk ? (
              <>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Venda Direta no Telegram (Sem Tiledesk)</span>
              </>
            ) : (
              <>
                <MessageCircle className="w-4 h-4 text-sky-400" />
                <span>Integrado ao Tiledesk / Suporte Humano</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-700/80 pb-3">
        <button
          onClick={() => setActiveTab('simulator')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'simulator'
              ? 'bg-sky-600 text-white shadow-lg border border-sky-400/30'
              : 'bg-slate-800/80 text-slate-400 hover:text-white'
          }`}
        >
          <Smartphone className="w-4 h-4 text-sky-300" />
          <span>Simulador Telegram ao Vivo</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-sky-600 text-white shadow-lg border border-sky-400/30'
              : 'bg-slate-800/80 text-slate-400 hover:text-white'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-300" />
          <span>Credenciais & Checkouts</span>
        </button>

        <button
          onClick={() => setActiveTab('buttons')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'buttons'
              ? 'bg-sky-600 text-white shadow-lg border border-sky-400/30'
              : 'bg-slate-800/80 text-slate-400 hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-300" />
          <span>Botões Inline & Teclados</span>
        </button>

        <button
          onClick={() => setActiveTab('qualification')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
            activeTab === 'qualification'
              ? 'bg-sky-600 text-white shadow-lg border border-sky-400/30'
              : 'bg-slate-800/80 text-slate-400 hover:text-white'
          }`}
        >
          <HelpCircle className="w-4 h-4 text-emerald-300" />
          <span>Perguntas de Qualificação</span>
        </button>
      </div>

      {/* TAB 1: SIMULATOR */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Telegram Phone Simulator Frame */}
          <div className="lg:col-span-2 bg-[#0f172a] border border-sky-500/30 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[580px]">
            {/* Telegram Header */}
            <div className="bg-[#17212b] border-b border-slate-700/80 p-3.5 flex items-center justify-between text-white shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center font-black text-white shadow text-sm">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold leading-tight">
                    @{config.botUsername || 'FacilitlyingSalesBot'}
                  </h4>
                  <span className="text-[11px] text-sky-400 flex items-center space-x-1 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
                    <span>bot oficial de vendas • ativo</span>
                  </span>
                </div>
              </div>

              <button
                onClick={() => initSimulatorChat(config)}
                className="p-2 bg-slate-800/80 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white text-xs font-semibold flex items-center space-x-1 cursor-pointer transition-all"
                title="Reiniciar Chat"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reiniciar</span>
              </button>
            </div>

            {/* Chat Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#0e1621] scrollbar-thin">
              {chatMessages.map((msg) => {
                const isUser = msg.sender === 'user';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 space-y-2 shadow-lg text-xs leading-relaxed ${
                        isUser
                          ? 'bg-sky-600 text-white rounded-tr-none'
                          : 'bg-[#182533] border border-slate-700/60 text-slate-100 rounded-tl-none'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {/* PDF Media Attachment Card if present */}
                      {msg.mediaPdfUrl && (
                        <div className="mt-2 p-2.5 rounded-xl bg-slate-900/90 border border-sky-500/40 flex items-center justify-between gap-3">
                          <div className="flex items-center space-x-2 overflow-hidden">
                            <FileText className="w-6 h-6 text-red-400 shrink-0" />
                            <div className="truncate">
                              <span className="block font-bold text-white truncate text-[11px]">
                                {msg.mediaPdfName || 'Amostra_Ebook.pdf'}
                              </span>
                              <span className="text-[10px] text-slate-400">PDF • Capítulos Selecionados</span>
                            </div>
                          </div>
                          <a
                            href={msg.mediaPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[10px] shrink-0 flex items-center space-x-1"
                          >
                            <Download className="w-3 h-3" />
                            <span>Baixar</span>
                          </a>
                        </div>
                      )}

                      <span className="block text-[10px] text-slate-400 text-right mt-1 font-mono">
                        {msg.timestamp}
                      </span>
                    </div>

                    {/* Telegram Inline Buttons Grid below Bot Message */}
                    {!isUser && msg.inlineButtons && msg.inlineButtons.length > 0 && (
                      <div className="w-[85%] grid grid-cols-1 gap-1.5 pt-1">
                        {msg.inlineButtons.map((btn) => (
                          <button
                            key={btn.id}
                            onClick={() => handleInlineButtonClick(btn)}
                            className="w-full py-2 px-3 rounded-xl bg-[#2b5278] hover:bg-[#32618e] text-sky-100 text-xs font-bold border border-sky-400/30 transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-md"
                          >
                            <span>{btn.label}</span>
                            {btn.url && <ExternalLink className="w-3 h-3 text-sky-300" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              {isSimulating && (
                <div className="flex items-center space-x-2 text-xs text-sky-400 font-medium p-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Bot digitando resposta...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Custom Reply Keyboards Bar */}
            {config.customKeyboards && config.customKeyboards.length > 0 && (
              <div className="bg-[#17212b] border-t border-slate-800 p-2 overflow-x-auto flex items-center space-x-2">
                <span className="text-[10px] text-slate-400 uppercase font-bold shrink-0 px-2">
                  Teclado:
                </span>
                {config.customKeyboards.map((kb, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(kb)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-200 border border-slate-700 text-xs font-semibold shrink-0 cursor-pointer transition-all"
                  >
                    {kb}
                  </button>
                ))}
              </div>
            )}

            {/* Chat Input Bar */}
            <div className="bg-[#17212b] border-t border-slate-800 p-3 flex items-center space-x-2 shrink-0">
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Escreva uma mensagem no Telegram..."
                className="flex-1 bg-[#0e1621] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!inputMsg.trim() || isSimulating}
                className="p-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold transition-all disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Side Helper & Information Panel */}
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Status do Bot no Servidor</span>
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Username Telegram:</span>
                  <strong className="text-sky-400">@{config.botUsername}</strong>
                </div>

                <div className="flex justify-between items-center p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Checkout Padrão:</span>
                  <strong className="text-emerald-400 uppercase">{config.defaultPlatform}</strong>
                </div>

                <div className="flex justify-between items-center p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Venda Direta (Sem Tiledesk):</span>
                  <strong className={config.bypassTiledesk ? 'text-emerald-400' : 'text-amber-400'}>
                    {config.bypassTiledesk ? 'SIM (Ativa)' : 'NÃO (Via Tiledesk)'}
                  </strong>
                </div>
              </div>

              <button
                onClick={handleTestWebhook}
                disabled={isTestingWebhook}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-all flex items-center justify-center space-x-2 cursor-pointer shadow"
              >
                {isTestingWebhook ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>Testar Conexão do Bot</span>
              </button>

              <button
                onClick={() => handleSendMessage('iniciar funil')}
                disabled={isSimulating}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all flex items-center justify-center space-x-2 cursor-pointer shadow"
              >
                <HelpCircle className="w-4 h-4 text-emerald-200" />
                <span>📋 Testar Funil de Qualificação</span>
              </button>

              {testResult && (
                <div
                  className={`p-3 rounded-xl border text-xs font-semibold ${
                    testResult.success
                      ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40'
                      : 'bg-red-950/40 text-red-300 border-red-500/40'
                  }`}
                >
                  {testResult.message}
                </div>
              )}
            </div>

            {/* Quick Actions Shortcuts */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider text-slate-400">
                Links de Checkout Cadastrados:
              </h4>

              <a
                href={config.kiwifyLink}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-slate-950 border border-emerald-500/30 hover:border-emerald-500 flex items-center justify-between text-xs text-emerald-300 font-bold transition-all"
              >
                <span>🛒 Kiwify Checkout Link</span>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
              </a>

              <a
                href={config.hotmartLink}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-slate-950 border border-sky-500/30 hover:border-sky-500 flex items-center justify-between text-xs text-sky-300 font-bold transition-all"
              >
                <span>🔥 Hotmart Checkout Link</span>
                <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
              </a>

              <a
                href={config.caktoLink}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-slate-950 border border-purple-500/30 hover:border-purple-500 flex items-center justify-between text-xs text-purple-300 font-bold transition-all"
              >
                <span>💥 Cakto Checkout Link</span>
                <ExternalLink className="w-3.5 h-3.5 text-purple-400" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CREDENTIALS & CHECKOUTS */}
      {activeTab === 'settings' && (
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Credenciais e Webhook do Telegram Bot</h3>
            <p className="text-xs text-slate-400">
              Configure o Token gerado no @BotFather do Telegram e os links oficiais das plataformas de infoprodutos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Bot Token (BotFather API Token)
              </label>
              <input
                type="text"
                value={config.botToken}
                onChange={(e) => setConfig({ ...config, botToken: e.target.value })}
                placeholder="7829104823:AAEvx90LqK_F91XZP0239_..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Username do Bot no Telegram
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-slate-500 font-bold">@</span>
                <input
                  type="text"
                  value={config.botUsername}
                  onChange={(e) => setConfig({ ...config, botUsername: e.target.value })}
                  placeholder="SeuBotUsername"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-7 pr-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-bold"
                />
              </div>
            </div>
          </div>

          {/* Webhook Endpoint */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              URL Oficial de Webhook (Telegram Bot API)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                readOnly
                value={config.webhookUrl}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-sky-400 font-mono"
              />
              <button
                onClick={handleCopyWebhook}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center space-x-1 cursor-pointer shrink-0"
              >
                {copiedUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedUrl ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/80 p-3.5 rounded-xl border border-sky-500/20">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-sky-300 block">⚡ Conectar Webhook no Telegram API</span>
                <p className="text-[11px] text-slate-400">
                  Registra este link diretamente nos servidores do Telegram para que o bot responda mensagens automaticamente no aplicativo.
                </p>
              </div>
              <button
                onClick={handleRegisterWebhook}
                disabled={isRegisteringWebhook}
                className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-all flex items-center space-x-2 cursor-pointer shrink-0 disabled:opacity-50 shadow-md"
              >
                {isRegisteringWebhook ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                ) : (
                  <Zap className="w-4 h-4 fill-slate-950 text-slate-950" />
                )}
                <span>{isRegisteringWebhook ? 'Conectando...' : 'Ativar Webhook no Telegram'}</span>
              </button>
            </div>

            {registerResult && (
              <div
                className={`p-3 rounded-xl border text-xs font-semibold ${
                  registerResult.success
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/50'
                    : 'bg-red-950/60 text-red-300 border-red-500/50'
                }`}
              >
                {registerResult.message}
              </div>
            )}

            {/* Diagnostic Checklist Box */}
            <div className="bg-slate-900/90 border border-sky-500/30 rounded-xl p-4 space-y-2.5 text-left">
              <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-sky-400" /> Se o Bot não responder no Telegram, verifique:
              </span>
              <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc pl-4">
                <li>
                  <strong className="text-amber-400">1. Ativar Webhook:</strong> Clique no botão azul <span className="text-sky-300 font-bold">"Ativar Webhook no Telegram"</span> acima para registrar este link oficial no Telegram API.
                </li>
                <li>
                  <strong className="text-amber-400">2. Iniciar Conversa:</strong> Abra a conversa privada no Telegram com seu bot e digite <code className="bg-slate-950 text-emerald-400 px-1 py-0.5 rounded">/start</code> ou <code className="bg-slate-950 text-emerald-400 px-1 py-0.5 rounded">oi</code>.
                </li>
                <li>
                  <strong className="text-amber-400">3. BotFather Token:</strong> Confirme se o Token inserido acima é exatamente o fornecido pelo <strong className="text-slate-200">@BotFather</strong> sem espaços extras.
                </li>
                <li>
                  <strong className="text-amber-400">4. Privacidade do Grupo:</strong> Se usar em grupos, envie <code className="bg-slate-950 text-sky-300 px-1 py-0.5 rounded">/setprivacy</code> para o <strong className="text-slate-200">@BotFather</strong> e selecione <strong className="text-emerald-400">DISABLED</strong>.
                </li>
              </ul>
            </div>
          </div>

          <hr className="border-slate-700/80" />

          {/* Sales Links Section */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span>Links de Checkout das Plataformas (Kiwify, Hotmart, Cakto)</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-4 space-y-2">
                <span className="text-xs font-bold text-emerald-400 block">🛒 Kiwify Link</span>
                <input
                  type="text"
                  value={config.kiwifyLink}
                  onChange={(e) => setConfig({ ...config, kiwifyLink: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono"
                />
              </div>

              <div className="bg-slate-900 border border-sky-500/30 rounded-xl p-4 space-y-2">
                <span className="text-xs font-bold text-sky-400 block">🔥 Hotmart Link</span>
                <input
                  type="text"
                  value={config.hotmartLink}
                  onChange={(e) => setConfig({ ...config, hotmartLink: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono"
                />
              </div>

              <div className="bg-slate-900 border border-purple-500/30 rounded-xl p-4 space-y-2">
                <span className="text-xs font-bold text-purple-400 block">💥 Cakto Link</span>
                <input
                  type="text"
                  value={config.caktoLink}
                  onChange={(e) => setConfig({ ...config, caktoLink: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-700">
            <button
              onClick={handleSaveConfig}
              disabled={isSaving}
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>Salvar Configurações do Telegram</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: INLINE BUTTONS & KEYBOARDS */}
      {activeTab === 'buttons' && (
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-slate-700">
            <div>
              <h3 className="text-base font-bold text-white">Botões Inline de Ação Rápida</h3>
              <p className="text-xs text-slate-400">
                Estes botões aparecem diretamente anexados às mensagens enviadas pelo bot no Telegram.
              </p>
            </div>
            <button
              onClick={addInlineButton}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Botão Inline</span>
            </button>
          </div>

          <div className="space-y-3">
            {config.inlineButtons.map((btn, index) => (
              <div
                key={btn.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full">
                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                      Texto do Botão
                    </label>
                    <input
                      type="text"
                      value={btn.label}
                      onChange={(e) => {
                        const updated = [...config.inlineButtons];
                        updated[index].label = e.target.value;
                        setConfig({ ...config, inlineButtons: updated });
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                      Ação do Botão
                    </label>
                    <select
                      value={btn.action}
                      onChange={(e) => {
                        const updated = [...config.inlineButtons];
                        updated[index].action = e.target.value as any;
                        if (e.target.value === 'buy_kiwify') updated[index].url = config.kiwifyLink;
                        if (e.target.value === 'buy_hotmart') updated[index].url = config.hotmartLink;
                        if (e.target.value === 'buy_cakto') updated[index].url = config.caktoLink;
                        setConfig({ ...config, inlineButtons: updated });
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-medium"
                    >
                      <option value="buy_kiwify">🛒 Comprar no Kiwify (URL)</option>
                      <option value="buy_hotmart">🔥 Comprar no Hotmart (URL)</option>
                      <option value="buy_cakto">💥 Comprar no Cakto (URL)</option>
                      <option value="download_pdf">📄 Baixar Amostra PDF</option>
                      <option value="ask_question">💬 Falar com Suporte</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                      URL de Destino (Opcional)
                    </label>
                    <input
                      type="text"
                      value={btn.url || ''}
                      onChange={(e) => {
                        const updated = [...config.inlineButtons];
                        updated[index].url = e.target.value;
                        setConfig({ ...config, inlineButtons: updated });
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-sky-300 font-mono"
                    />
                  </div>
                </div>

                <button
                  onClick={() => removeInlineButton(btn.id)}
                  className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-700">
            <button
              onClick={handleSaveConfig}
              disabled={isSaving}
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>Salvar Botões Inline</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: QUALIFICATION QUESTIONS */}
      {activeTab === 'qualification' && (
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-6 shadow-xl">
          {/* Header & Quick Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-700">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-emerald-400" />
                <span>Funil de Perguntas de Qualificação Automática</span>
              </h3>
              <p className="text-xs text-slate-400">
                Configure as perguntas e opções para filtrar clientes antes de enviar as ofertas no Kiwify, Hotmart e Cakto.
              </p>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <button
                onClick={startFunnelInSimulator}
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-all flex items-center space-x-2 shadow-lg cursor-pointer"
              >
                <Smartphone className="w-4 h-4 text-sky-200" />
                <span>🚀 Testar este Funil no Simulador</span>
              </button>

              <button
                onClick={addQuestionStep}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-600 transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>+ Adicionar Pergunta</span>
              </button>
            </div>
          </div>

          {/* Success Banner */}
          {saveSuccessNotice && (
            <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center justify-between shadow-lg animate-fade-in">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{saveSuccessNotice}</span>
              </div>
              <button
                onClick={startFunnelInSimulator}
                className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer transition-colors"
              >
                Ver no Simulador →
              </button>
            </div>
          )}

          {/* List of Questions */}
          <div className="space-y-6">
            {config.qualificationQuestions.map((q, idx) => (
              <div key={q.id || idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-md">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-black">
                      Etapa {q.stepNumber} do Funil
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">{q.options.length} Opções de resposta</span>
                  </div>

                  <button
                    onClick={() => removeQuestionStep(idx)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    title="Excluir Pergunta"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                    Pergunta Exibida pelo Bot no Telegram:
                  </label>
                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) => {
                      const updated = [...config.qualificationQuestions];
                      updated[idx].question = e.target.value;
                      setConfig({ ...config, qualificationQuestions: updated });
                    }}
                    placeholder="Digite a pergunta de qualificação..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-3 pl-3 sm:pl-4 border-l-2 border-emerald-500/40">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-emerald-400 font-extrabold uppercase tracking-wider">
                      Opções de Resposta do Usuário (Botões Inline):
                    </span>
                    <button
                      onClick={() => addOptionToQuestion(idx)}
                      className="text-xs text-sky-400 hover:text-sky-300 font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Adicionar Opção</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="flex-1 space-y-1">
                          <label className="block text-[9px] text-slate-500 font-bold uppercase">Texto do Botão:</label>
                          <input
                            type="text"
                            value={opt.label}
                            onChange={(e) => {
                              const updated = [...config.qualificationQuestions];
                              updated[idx].options[oIdx].label = e.target.value;
                              setConfig({ ...config, qualificationQuestions: updated });
                            }}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-100 font-semibold"
                          />
                        </div>

                        <div className="w-full sm:w-64 space-y-1">
                          <label className="block text-[9px] text-slate-500 font-bold uppercase">Link de Oferta / Destino (Opcional):</label>
                          <input
                            type="text"
                            value={opt.offerLink || ''}
                            placeholder="ex: https://kiwify.app/m/..."
                            onChange={(e) => {
                              const updated = [...config.qualificationQuestions];
                              updated[idx].options[oIdx].offerLink = e.target.value;
                              setConfig({ ...config, qualificationQuestions: updated });
                            }}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-sky-300 font-mono"
                          />
                        </div>

                        <button
                          onClick={() => removeOptionFromQuestion(idx, oIdx)}
                          className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-900 rounded-lg transition-colors cursor-pointer shrink-0 self-end sm:self-center"
                          title="Remover Opção"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Save Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-700">
            <button
              onClick={startFunnelInSimulator}
              className="text-xs text-sky-400 hover:text-sky-300 font-bold flex items-center space-x-1.5 cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              <span>Simular Funil no Telegram ao Vivo</span>
            </button>

            <button
              onClick={handleSaveConfig}
              disabled={isSaving}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-xl transition-all cursor-pointer"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>Salvar Funil de Qualificação</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
