import React, { useState, useEffect } from 'react';
import {
  User,
  Ebook,
  Lead,
  SocialAutomationConfig,
  TiledeskConfig,
  DashboardStats,
  WebhookLog
} from './types';
import { api } from './services/api';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { EbookCreatorView } from './components/EbookCreatorView';
import { SocialAutomationView } from './components/SocialAutomationView';
import { TiledeskFunnelView } from './components/TiledeskFunnelView';
import { TelegramBotView } from './components/TelegramBotView';
import { LeadsManagerView } from './components/LeadsManagerView';
import { SettingsView } from './components/SettingsView';
import { DocsView } from './components/DocsView';
import { AuthModal } from './components/AuthModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [geminiKeySet, setGeminiKeySet] = useState(true);

  // App Data State
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [socialConfig, setSocialConfig] = useState<SocialAutomationConfig | null>(null);
  const [tiledeskConfig, setTiledeskConfig] = useState<TiledeskConfig | null>(null);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);

  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [
        meRes,
        statsRes,
        ebooksRes,
        leadsRes,
        socialRes,
        tiledeskRes,
        logsRes,
        settRes
      ] = await Promise.all([
        api.getMe().catch(() => null),
        api.getDashboardStats().catch(() => null),
        api.getEbooks().catch(() => []),
        api.getLeads().catch(() => []),
        api.getSocialConfig().catch(() => null),
        api.getTiledeskConfig().catch(() => null),
        api.getWebhookLogs().catch(() => []),
        api.getSystemSettings().catch(() => ({ geminiKeySet: true })),
      ]);

      if (meRes?.user) setUser(meRes.user);
      if (statsRes) setStats(statsRes);
      if (ebooksRes) setEbooks(ebooksRes);
      if (leadsRes) setLeads(leadsRes);
      if (socialRes) setSocialConfig(socialRes);
      if (tiledeskRes) setTiledeskConfig(tiledeskRes);
      if (logsRes) setWebhookLogs(logsRes);
      if (settRes) setGeminiKeySet(settRes.geminiKeySet);
    } catch (err) {
      console.error('Error loading initial data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEbookCreated = async (newEbook: Ebook) => {
    setEbooks((prev) => [newEbook, ...prev]);
    const updatedStats = await api.getDashboardStats().catch(() => null);
    if (updatedStats) setStats(updatedStats);
  };

  const handleSendToTiledesk = async (leadId: string) => {
    try {
      await api.sendLeadToTiledesk(leadId);
      const updatedLeads = await api.getLeads();
      setLeads(updatedLeads);
      const updatedLogs = await api.getWebhookLogs();
      setWebhookLogs(updatedLogs);
      const updatedStats = await api.getDashboardStats();
      setStats(updatedStats);
    } catch (err: any) {
      alert(err.message || 'Erro ao enviar ao Tiledesk');
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (e) {
      console.warn('Logout error:', e);
    }
    setUser(null);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex flex-col font-sans selection:bg-sky-500 selection:text-slate-900">
      
      {/* Top Header */}
      <Header
        user={user}
        geminiKeySet={geminiKeySet}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Layout Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
        
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          leadsCount={leads.length}
          ebooksCount={ebooks.length}
        />

        {/* Content View Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-sky-500/20 border-t-sky-400 rounded-full animate-spin mx-auto"></div>
              <p className="text-xs font-semibold text-slate-400">Carregando Facilitlying...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  stats={stats}
                  ebooks={ebooks}
                  leads={leads}
                  onNavigate={setActiveTab}
                  onSendToTiledesk={handleSendToTiledesk}
                />
              )}

              {activeTab === 'ebooks' && (
                <EbookCreatorView
                  onEbookCreated={handleEbookCreated}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'automation' && (
                <SocialAutomationView
                  config={socialConfig}
                  onConfigUpdated={(cfg) => setSocialConfig(cfg)}
                  onRunBatchCompleted={loadData}
                />
              )}

              {activeTab === 'tiledesk' && (
                <TiledeskFunnelView
                  config={tiledeskConfig}
                  logs={webhookLogs}
                  onConfigUpdated={(cfg) => setTiledeskConfig(cfg)}
                  onLogsUpdated={(logs) => setWebhookLogs(logs)}
                />
              )}

              {activeTab === 'telegram' && (
                <TelegramBotView />
              )}

              {activeTab === 'leads' && (
                <LeadsManagerView
                  leads={leads}
                  onLeadsUpdated={loadData}
                />
              )}

              {activeTab === 'settings' && <SettingsView />}

              {activeTab === 'docs' && <DocsView />}
            </>
          )}
        </main>

      </div>

      {/* Footer */}
      <footer className="px-8 py-3 bg-[#0f172a] border-t border-slate-700/50 text-[10px] text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2">
        <div>FACILITLYING © 2024 - Sistema de Automação IA - Código Open Source</div>
        <div className="flex gap-4">
          <span>Documentação</span>
          <span>API Key Status: OK</span>
          <span className="text-emerald-400">v1.0.4 - Estável</span>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(usr) => setUser(usr)}
      />

    </div>
  );
}
