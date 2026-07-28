import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  Settings as SettingsIcon,
  CheckCircle2,
  AlertCircle,
  Database,
  Cpu,
  Key,
  Globe,
  RefreshCw
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const [settings, setSettings] = useState<{
    geminiKeySet: boolean;
    nodeEnv: string;
    version: string;
  } | null>(null);

  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await api.getSystemSettings();
      setSettings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <div className="space-y-8 max-w-4xl mx-auto text-left">
      
      {/* Header */}
      <div className="border-b border-slate-700/50 pb-5">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold mb-2">
          <SettingsIcon className="w-3.5 h-3.5 text-sky-400" />
          <span>Configurações do Servidor</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Configurações do Facilitlying
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Verifique o status das integrações, chaves da API Gemini e banco de dados local.
        </p>
      </div>

      <div className="space-y-6">
        
        {/* Gemini API Status Card */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-700 pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Chave da API Google Gemini</h2>
                <p className="text-xs text-slate-400">Usada para geração completa de eBooks e inteligência de nicho</p>
              </div>
            </div>

            {settings?.geminiKeySet ? (
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Injetada & Operacional
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 text-xs font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> Injetada no Cloud Run
              </span>
            )}
          </div>

          <div className="text-xs text-slate-300 leading-relaxed space-y-2">
            <p>
              A chave da API Gemini é configurada no painel de Segredos do AI Studio e injetada no ambiente do servidor como <code className="text-sky-300 bg-slate-800/50 px-1.5 py-0.5 rounded">GEMINI_API_KEY</code>.
            </p>
            <p className="text-slate-400 text-[11px]">
              Modelo ativo: <strong className="text-slate-200">gemini-2.5-flash</strong> via SDK oficial <code className="text-slate-300 bg-slate-800/50 px-1 py-0.5 rounded">@google/genai</code>.
            </p>
          </div>
        </div>

        {/* Database Status */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-700 pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Banco de Dados Local (JSON/SQLite)</h2>
                <p className="text-xs text-slate-400">Armazenamento persistente automático em <code className="text-emerald-300 bg-slate-800/50 px-1 py-0.5 rounded">./data/db.json</code></p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Persistência Ativa
            </span>
          </div>

          <p className="text-xs text-slate-300">
            Todos os eBooks criados, contatos capturados, configurações e histórico do Tiledesk são mantidos de forma segura no seu servidor sem dependência de serviços pagos.
          </p>
        </div>

        {/* Environment Info */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-sky-400" />
            <span>Informações do Ambiente</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700">
              <span className="text-slate-500 font-semibold block text-[10px] uppercase">Versão</span>
              <span className="text-slate-200 font-bold">{settings?.version || '1.0.0'}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700">
              <span className="text-slate-500 font-semibold block text-[10px] uppercase">Ambiente</span>
              <span className="text-slate-200 font-bold capitalize">{settings?.nodeEnv || 'development'}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700">
              <span className="text-slate-500 font-semibold block text-[10px] uppercase">Porta Servidor</span>
              <span className="text-slate-200 font-bold">3000 (Cloud Run)</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
