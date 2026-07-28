import React, { useState } from 'react';
import { TiledeskConfig, WebhookLog, SalesPlatform } from '../types';
import { api } from '../services/api';
import {
  MessageSquare,
  Webhook,
  Send,
  Save,
  CheckCircle2,
  AlertCircle,
  Phone,
  Link,
  DollarSign,
  Copy,
  Clock,
  Sparkles,
  Loader2
} from 'lucide-react';

interface TiledeskFunnelViewProps {
  config: TiledeskConfig | null;
  logs: WebhookLog[];
  onConfigUpdated: (config: TiledeskConfig) => void;
  onLogsUpdated: (logs: WebhookLog[]) => void;
}

const SALES_PLATFORMS: { id: SalesPlatform; name: string; icon: string }[] = [
  { id: 'kiwify', name: 'Kiwify', icon: '🟢' },
  { id: 'hotmart', name: 'Hotmart', icon: '🔥' },
  { id: 'monetizze', name: 'Monetizze', icon: '🔵' },
  { id: 'eduzz', name: 'Eduzz', icon: '🟡' },
  { id: 'green', name: 'Green', icon: '☘️' },
  { id: 'outra', name: 'Outra Plataforma / WhatsApp', icon: '💼' },
];

export const TiledeskFunnelView: React.FC<TiledeskFunnelViewProps> = ({
  config,
  logs,
  onConfigUpdated,
  onLogsUpdated,
}) => {
  const [localConfig, setLocalConfig] = useState<TiledeskConfig | null>(config);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!localConfig) return null;

  const handleSave = async () => {
    setIsSaving(true);
    setTestResult(null);
    try {
      const updated = await api.updateTiledeskConfig(localConfig);
      onConfigUpdated(updated);
      setTestResult({
        success: true,
        message: 'Configurações e Funil de Vendas salvos com sucesso!',
      });
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar Tiledesk.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestWebhook = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await api.testTiledeskWebhook();
      setTestResult({
        success: res.success,
        message: res.message,
      });
      const updatedLogs = await api.getWebhookLogs();
      onLogsUpdated(updatedLogs);
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'Erro ao testar Webhook do Tiledesk.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto text-left">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-700/50 pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold mb-2">
            <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
            <span>Integração de Mensageria & Conversão</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Funil de Vendas Tiledesk + WhatsApp
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Conecte o Tiledesk para despachar os leads do eBook para a sequência de conversão e fechamento no WhatsApp.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleTestWebhook}
            disabled={isTesting}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-bold transition-all disabled:opacity-50"
          >
            {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Webhook className="w-4 h-4 text-sky-400" />}
            <span>Testar Conexão Webhook</span>
          </button>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Funil</span>
          </button>
        </div>
      </div>

      {testResult && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between ${
            testResult.success
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border border-red-500/30 text-red-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {testResult.success ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400" />
            )}
            <span>{testResult.message}</span>
          </div>
          <button onClick={() => setTestResult(null)} className="opacity-60 hover:opacity-100">✕</button>
        </div>
      )}

      {/* WEBHOOK & SALES PLATFORM CONFIGURATION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Tiledesk Credentials */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-4 shadow-lg">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-700/80 pb-3">
            <Webhook className="w-4 h-4 text-sky-400" />
            <span>Credenciais do Webhook Tiledesk</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-1">ID do Projeto Tiledesk:</label>
              <input
                type="text"
                value={localConfig.projectId}
                onChange={(e) => setLocalConfig({ ...localConfig, projectId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">URL do Webhook Tiledesk (Endpoint):</label>
              <input
                type="url"
                value={localConfig.webhookUrl}
                onChange={(e) => setLocalConfig({ ...localConfig, webhookUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">Número do WhatsApp Ativo:</label>
              <div className="relative">
                <input
                  type="text"
                  value={localConfig.whatsappNumber}
                  onChange={(e) => setLocalConfig({ ...localConfig, whatsappNumber: e.target.value })}
                  className="w-full px-3.5 py-2 pl-9 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
                />
                <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Sales Platform Selection */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-4 shadow-lg">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-700/80 pb-3">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Plataforma de Checkout de Vendas</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-2">Selecione a Plataforma de Pagamento:</label>
              <div className="grid grid-cols-2 gap-2">
                {SALES_PLATFORMS.map((plat) => {
                  const isSel = localConfig.defaultSalesPlatform === plat.id;
                  return (
                    <button
                      type="button"
                      key={plat.id}
                      onClick={() => setLocalConfig({ ...localConfig, defaultSalesPlatform: plat.id })}
                      className={`p-2.5 rounded-lg text-left border flex items-center space-x-2 transition-all ${
                        isSel
                          ? 'bg-sky-500/10 border-sky-500 text-white font-bold'
                          : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <span className="text-sm">{plat.icon}</span>
                      <span className="text-xs">{plat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-slate-300 font-bold mb-1">Link Padrão da Oferta / Checkout:</label>
              <div className="relative">
                <input
                  type="url"
                  placeholder="https://kiwify.app/m/..."
                  value={localConfig.defaultSalesLink}
                  onChange={(e) => setLocalConfig({ ...localConfig, defaultSalesLink: e.target.value })}
                  className="w-full px-3.5 py-2 pl-9 rounded-lg bg-slate-800/50 border border-slate-700 text-white focus:outline-none focus:border-sky-500"
                />
                <Link className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* WHATSAPP SALES FUNNEL MESSAGE SEQUENCE BUILDER */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-6 shadow-xl">
        <div>
          <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-sky-400" />
              <span>Fluxo de Automação e Conversação no WhatsApp</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
              ⚡ Sem envio de arquivos no início • Link no final
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Personalize as mensagens enviadas pela IA. Use as variáveis <code className="text-sky-300 bg-slate-800/50 px-1 py-0.5 rounded">{"{{nome}}"}</code>, <code className="text-sky-300 bg-slate-800/50 px-1 py-0.5 rounded">{"{{niche}}"}</code> e <code className="text-sky-300 bg-slate-800/50 px-1 py-0.5 rounded">{"{{sales_link}}"}</code>.
          </p>
        </div>

        {/* Rule Banner */}
        <div className="bg-slate-900/90 border border-sky-500/30 p-3.5 rounded-xl flex items-start gap-3 text-xs">
          <Sparkles className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sky-200 text-xs">Diretriz da Conversa Consultiva de Alta Conversão:</h4>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              <strong>1.</strong> Nenhum arquivo ou PDF é enviado no início da conversa.<br />
              <strong>2.</strong> O bot utiliza as variáveis para entender profissionalmente o que o cliente busca.<br />
              <strong>3.</strong> Após o diálogo responsivo, o link oficial de compra do e-book (Kiwify / checkout) é enviado no final para fechamento imediato.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Step 1: Welcome */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-md bg-sky-500/10 text-sky-300 border border-sky-500/20 font-bold uppercase tracking-wider text-[10px] inline-block">
                Passo 1: Boas-Vindas & Sondagem (Sem Arquivos)
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Entender o objetivo do cliente usando as variáveis de contato.</p>
            <textarea
              rows={4}
              value={localConfig.funnelMessages.welcome}
              onChange={(e) =>
                setLocalConfig({
                  ...localConfig,
                  funnelMessages: { ...localConfig.funnelMessages, welcome: e.target.value },
                })
              }
              className="w-full p-3 rounded-lg bg-slate-800/50 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Step 2: Nurture */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-md bg-sky-500/10 text-sky-300 border border-sky-500/20 font-bold uppercase tracking-wider text-[10px] inline-block">
                Passo 2: Diagnóstico Consultivo & Empatia
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Conectar a dor informada com a solução validada do e-book.</p>
            <textarea
              rows={4}
              value={localConfig.funnelMessages.nurture}
              onChange={(e) =>
                setLocalConfig({
                  ...localConfig,
                  funnelMessages: { ...localConfig.funnelMessages, nurture: e.target.value },
                })
              }
              className="w-full p-3 rounded-lg bg-slate-800/50 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Step 3: Offer */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-bold uppercase tracking-wider text-[10px] inline-block">
                Passo 3: Sugestão do Livro + Link de Compra
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Apresenta a sugestão do livro e o link direto para checkout na Kiwify.</p>
            <textarea
              rows={4}
              value={localConfig.funnelMessages.offer}
              onChange={(e) =>
                setLocalConfig({
                  ...localConfig,
                  funnelMessages: { ...localConfig.funnelMessages, offer: e.target.value },
                })
              }
              className="w-full p-3 rounded-lg bg-slate-800/50 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Step 4: Post Sale */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20 font-bold uppercase tracking-wider text-[10px] inline-block">
                Passo 4: Confirmação & Pós-Venda
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Mensagem após a confirmação da compra no gateway.</p>
            <textarea
              rows={4}
              value={localConfig.funnelMessages.postSale}
              onChange={(e) =>
                setLocalConfig({
                  ...localConfig,
                  funnelMessages: { ...localConfig.funnelMessages, postSale: e.target.value },
                })
              }
              className="w-full p-3 rounded-lg bg-slate-800/50 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

        </div>
      </div>

      {/* LOGS TABLE */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Histórico de Disparos Tiledesk</h2>
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-700">
                <tr>
                  <th className="px-4 py-3">Data / Hora</th>
                  <th className="px-4 py-3">Lead</th>
                  <th className="px-4 py-3">Rede Originária</th>
                  <th className="px-4 py-3">Status Webhook</th>
                  <th className="px-4 py-3">Payload do Envio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30">
                    <td className="px-4 py-3 text-slate-400 font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-100">{log.leadName}</td>
                    <td className="px-4 py-3 capitalize font-semibold text-slate-300">{log.leadNetwork}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold text-[10px]">
                        200 OK - {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 font-mono text-[10px] max-w-xs truncate">
                      {log.payloadPreview}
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
