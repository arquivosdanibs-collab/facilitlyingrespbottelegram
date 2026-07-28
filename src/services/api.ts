import {
  Ebook,
  EbookQuestionnaire,
  Lead,
  LeadStatus,
  SocialAutomationConfig,
  ScheduledPost,
  SocialTemplate,
  TiledeskConfig,
  DashboardStats,
  WebhookLog,
  User,
  ABTest,
  ConversionReportData,
  TelegramBotConfig,
  TelegramSimulationMessage,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('facilitlying_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string>),
  };

  const requestUrl = url.startsWith('/') ? `${API_BASE}${url}` : url;

  const res = await fetch(requestUrl, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(errorData.message || `Erro HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Auth
  async login(email: string, password?: string): Promise<{ user: User; token: string }> {
    return fetchJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(name: string, email: string, password?: string): Promise<{ user: User; token: string }> {
    return fetchJson('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  async logout(): Promise<{ success: boolean }> {
    localStorage.removeItem('facilitlying_token');
    return fetchJson('/api/auth/logout', { method: 'POST' });
  },

  async getMe(): Promise<{ user: User }> {
    return fetchJson('/api/auth/me');
  },

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    return fetchJson('/api/dashboard/stats');
  },

  // eBooks
  async getEbooks(): Promise<Ebook[]> {
    return fetchJson('/api/ebooks');
  },

  async generateEbook(questionnaire: EbookQuestionnaire): Promise<Ebook> {
    return fetchJson('/api/ebooks/generate', {
      method: 'POST',
      body: JSON.stringify(questionnaire),
    });
  },

  async generateImagePrompt(params: {
    title: string;
    summary?: string;
    topic?: string;
    niche?: string;
    style?: string;
  }): Promise<{ prompt: string }> {
    return fetchJson('/api/ebooks/generate-image-prompt', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  async generateChapterArtwork(params: {
    prompt: string;
    title: string;
    style?: string;
    chapterNum?: number;
  }): Promise<{ imageUrl: string; prompt: string }> {
    return fetchJson('/api/ebooks/generate-chapter-artwork', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  async deleteEbook(id: string): Promise<{ success: boolean }> {
    return fetchJson(`/api/ebooks/${id}`, {
      method: 'DELETE',
    });
  },

  // Leads
  async getLeads(): Promise<Lead[]> {
    return fetchJson('/api/leads');
  },

  async createLead(leadData: Partial<Lead>): Promise<Lead> {
    return fetchJson('/api/leads', {
      method: 'POST',
      body: JSON.stringify(leadData),
    });
  },

  async updateLeadStatus(id: string, status: LeadStatus): Promise<Lead> {
    return fetchJson(`/api/leads/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async sendLeadToTiledesk(id: string): Promise<{ success: boolean; log: WebhookLog }> {
    return fetchJson(`/api/leads/${id}/send-tiledesk`, {
      method: 'POST',
    });
  },

  async enrichLead(id: string): Promise<Lead> {
    return fetchJson(`/api/leads/${id}/enrich`, {
      method: 'POST',
    });
  },

  async enrichAllLeads(): Promise<{ success: boolean; count: number; leads: Lead[] }> {
    return fetchJson('/api/leads/enrich-batch', {
      method: 'POST',
    });
  },

  async deleteLead(id: string): Promise<{ success: boolean }> {
    return fetchJson(`/api/leads/${id}`, {
      method: 'DELETE',
    });
  },

  // Social Automation
  async getSocialConfig(): Promise<SocialAutomationConfig> {
    return fetchJson('/api/automation/social');
  },

  async updateSocialConfig(config: SocialAutomationConfig): Promise<SocialAutomationConfig> {
    return fetchJson('/api/automation/social', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  },

  async runSocialAutomationBatch(network?: string): Promise<{ newLeadsCount: number; message: string }> {
    return fetchJson('/api/automation/social/run', {
      method: 'POST',
      body: JSON.stringify({ network }),
    });
  },

  async generateAIComment(params: {
    postContent: string;
    targetAccountType?: string;
    network?: string;
    brandVoice?: string;
    customInstructions?: string;
  }): Promise<{ comment: string; brandVoice: string; targetAccountType: string }> {
    return fetchJson('/api/automation/social/generate-comment', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  // Social Content Calendar (Scheduled Posts)
  async getScheduledPosts(): Promise<ScheduledPost[]> {
    return fetchJson('/api/social/posts');
  },

  async createScheduledPost(post: Partial<ScheduledPost>): Promise<ScheduledPost> {
    return fetchJson('/api/social/posts', {
      method: 'POST',
      body: JSON.stringify(post),
    });
  },

  async updateScheduledPost(id: string, post: Partial<ScheduledPost>): Promise<ScheduledPost> {
    return fetchJson(`/api/social/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(post),
    });
  },

  async deleteScheduledPost(id: string): Promise<{ success: boolean }> {
    return fetchJson(`/api/social/posts/${id}`, {
      method: 'DELETE',
    });
  },

  async publishPostNow(id: string): Promise<ScheduledPost> {
    return fetchJson(`/api/social/posts/${id}/publish`, {
      method: 'POST',
    });
  },

  async generateAiPost(params: {
    topic: string;
    niche?: string;
    network?: string;
    brandVoice?: string;
    mediaType?: string;
  }): Promise<{
    title: string;
    caption: string;
    hashtags: string[];
    suggestedMediaPrompt: string;
    mediaUrl: string;
    mediaType: 'image' | 'video' | 'carousel';
    bestTimeSuggestion: string;
  }> {
    return fetchJson('/api/social/posts/generate-ai', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  // Social Post Templates Gallery
  async getSocialTemplates(): Promise<SocialTemplate[]> {
    return fetchJson('/api/social/templates');
  },

  async createSocialTemplate(template: Partial<SocialTemplate>): Promise<SocialTemplate> {
    return fetchJson('/api/social/templates', {
      method: 'POST',
      body: JSON.stringify(template),
    });
  },

  async deleteSocialTemplate(id: string): Promise<{ success: boolean }> {
    return fetchJson(`/api/social/templates/${id}`, {
      method: 'DELETE',
    });
  },

  // Tiledesk
  async getTiledeskConfig(): Promise<TiledeskConfig> {
    return fetchJson('/api/tiledesk/config');
  },

  async updateTiledeskConfig(config: TiledeskConfig): Promise<TiledeskConfig> {
    return fetchJson('/api/tiledesk/config', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  },

  async testTiledeskWebhook(): Promise<{ success: boolean; message: string; responseCode: number }> {
    return fetchJson('/api/tiledesk/test-webhook', {
      method: 'POST',
    });
  },

  async getWebhookLogs(): Promise<WebhookLog[]> {
    return fetchJson('/api/tiledesk/logs');
  },

  // A/B Testing
  async getABTests(): Promise<ABTest[]> {
    return fetchJson('/api/abtests');
  },

  async generateABTestVariations(params: {
    topic: string;
    niche?: string;
    network?: string;
    baseCaption?: string;
  }): Promise<{
    variantA: { title: string; caption: string; cta: string };
    variantB: { title: string; caption: string; cta: string };
    variantC: { title: string; caption: string; cta: string };
  }> {
    return fetchJson('/api/abtests/generate', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  async createABTest(testData: Partial<ABTest>): Promise<ABTest> {
    return fetchJson('/api/abtests', {
      method: 'POST',
      body: JSON.stringify(testData),
    });
  },

  async selectABWinner(id: string, winnerVariant: 'A' | 'B' | 'C'): Promise<ABTest> {
    return fetchJson(`/api/abtests/${id}/winner`, {
      method: 'POST',
      body: JSON.stringify({ winnerVariant }),
    });
  },

  async deleteABTest(id: string): Promise<{ success: boolean }> {
    return fetchJson(`/api/abtests/${id}`, {
      method: 'DELETE',
    });
  },

  // Conversion Reports
  async getConversionReports(): Promise<ConversionReportData> {
    return fetchJson('/api/reports/conversions');
  },

  // Telegram Sales Bot
  async getTelegramConfig(): Promise<TelegramBotConfig> {
    return fetchJson('/api/telegram/config');
  },

  async updateTelegramConfig(config: TelegramBotConfig): Promise<TelegramBotConfig> {
    return fetchJson('/api/telegram/config', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  },

  async testTelegramWebhook(): Promise<{ success: boolean; message: string; botUsername: string }> {
    return fetchJson('/api/telegram/test-webhook', {
      method: 'POST',
    });
  },

  async setTelegramWebhook(botToken?: string, webhookUrl?: string): Promise<{ success: boolean; message: string; result?: any }> {
    return fetchJson('/api/telegram/set-webhook', {
      method: 'POST',
      body: JSON.stringify({ botToken, webhookUrl }),
    });
  },

  async simulateTelegramMessage(userMessage: string, step?: number): Promise<{
    replyMessage: TelegramSimulationMessage;
    leadCreated?: boolean;
  }> {
    return fetchJson('/api/telegram/simulate', {
      method: 'POST',
      body: JSON.stringify({ userMessage, step }),
    });
  },

  // System settings
  async getSystemSettings(): Promise<{ geminiKeySet: boolean; nodeEnv: string; version: string }> {
    return fetchJson('/api/settings');
  },
};
