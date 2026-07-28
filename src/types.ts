export type LeadStatus = 'quente' | 'morno' | 'frio';

export type SocialNetwork = 'instagram' | 'tiktok' | 'facebook';

export type WritingStyle = 'formal' | 'casual' | 'tecnico' | 'persuasivo' | 'motivacional';

export type ImageVisualStyle = 'photorealistic' | 'cartoonish' | 'abstract' | 'minimalist' | '3d-render' | 'cyberpunk' | 'flat-art';

export type SalesPlatform = 'kiwify' | 'hotmart' | 'monetizze' | 'eduzz' | 'green' | 'outra';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface EbookQuestionnaire {
  topic: string;
  targetAudienceAge: string;
  targetAudienceProfession: string;
  targetAudienceInterests: string;
  niche: string;
  writingStyle: WritingStyle;
  chaptersCount: number;
  keywords: string;
  authorName: string;
  salesLink?: string;
  includeImages?: boolean;
  imageStyle?: ImageVisualStyle;
  customImagePrompt?: string;
}

export interface EbookChapter {
  chapterNumber: number;
  title: string;
  summary: string;
  content: string;
  keyTakeaways: string[];
  imageUrl?: string;
  imagePrompt?: string;
}

export interface Ebook {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  niche: string;
  topic: string;
  chaptersCount: number;
  createdAt: string;
  chapters: EbookChapter[];
  tableOfContents: string[];
  coverColorHex: string;
  coverImageUrl?: string;
  imageStyle?: ImageVisualStyle;
  downloadsCount: number;
  salesCount: number;
  revenueEstimate: number;
  salesLink?: string;
}

export interface Lead {
  id: string;
  name: string;
  handle: string;
  network: SocialNetwork;
  status: LeadStatus;
  niche: string;
  engagementType: string; // e.g. "Comentou em post #emagrecimento", "Seguiu perfil", "Curtiu vídeo"
  interactionCount: number;
  phone?: string;
  email?: string;
  notes?: string;
  tailoredComment?: string;
  targetAccountType?: string;
  tiledeskSent: boolean;
  tiledeskSentAt?: string;
  createdAt: string;
  // Gemini AI Enriched Fields
  aiInterestSummary?: string;
  aiSuggestedOffer?: string;
  aiScore?: number;
  aiNextAction?: string;
  aiEnrichedAt?: string;
}

export interface SocialAutomationConfig {
  brandVoice: string; // e.g. "Persuasivo & Vendas", "Casual & Amigável", "Autoridade & Especialista"
  brandVoiceInstructions?: string;
  commentTailoringEnabled: boolean;
  targetAccountTypes: string[]; // e.g. ["influencers in health", "tech blogs", "fitness creators", "business mentors"]
  instagram: {
    enabled: boolean;
    keywords: string[];
    hashtags: string[];
    targetAccountTypes: string[];
    autoComment: boolean;
    commentTemplates: string[];
    autoFollow: boolean;
    dailyLimit: number;
    pageAccessToken?: string;
    verifyToken?: string;
    webhookUrl?: string;
  };
  tiktok: {
    enabled: boolean;
    keywords: string[];
    hashtags: string[];
    targetAccountTypes: string[];
    autoLike: boolean;
    autoComment: boolean;
    commentTemplates: string[];
    dailyLimit: number;
  };
  facebook: {
    enabled: boolean;
    keywords: string[];
    groupKeywords: string[];
    targetAccountTypes: string[];
    autoEngage: boolean;
    dailyLimit: number;
  };
}

export interface TiledeskConfig {
  enabled: boolean;
  projectId: string;
  webhookUrl: string;
  apiKey: string;
  whatsappNumber: string;
  defaultSalesPlatform: SalesPlatform;
  defaultSalesLink: string;
  funnelMessages: {
    welcome: string;
    nurture: string;
    offer: string;
    postSale: string;
  };
}

export interface DashboardStats {
  totalEbooks: number;
  totalLeads: number;
  hotLeads: number;
  warmLeads: number;
  coldLeads: number;
  conversionRate: number;
  tiledeskSentCount: number;
  revenueTotal: number;
  networkBreakdown: {
    instagram: number;
    tiktok: number;
    facebook: number;
  };
}

export interface SocialTemplate {
  id: string;
  title: string;
  category: string; // e.g. "Lançamento", "Conteúdo Educativo", "Prova Social", "Oferta Direta", "Engajamento"
  captionPattern: string;
  mediaType: 'image' | 'video' | 'carousel';
  hashtags: string[];
  ctaUrl?: string;
  niche?: string;
  createdAt: string;
}

export interface ScheduledPost {
  id: string;
  title: string;
  caption: string;
  mediaUrl?: string;
  mediaType: 'image' | 'video' | 'carousel';
  networks: ('instagram' | 'tiktok' | 'facebook' | 'youtube' | 'linkedin')[];
  scheduledDate: string; // ISO string e.g. "2026-07-26T14:00:00.000Z"
  status: 'scheduled' | 'published' | 'draft' | 'failed';
  niche?: string;
  hashtags?: string[];
  ctaUrl?: string;
  aiGenerated?: boolean;
  engagementStats?: {
    likes?: number;
    comments?: number;
    shares?: number;
    clicks?: number;
    engagementLevel?: 'high' | 'medium' | 'low';
  };
  createdAt: string;
}

export interface WebhookLog {
  id: string;
  timestamp: string;
  leadName: string;
  leadNetwork: SocialNetwork;
  status: 'sucesso' | 'erro';
  responseCode: number;
  payloadPreview: string;
}

export interface ABTestVariant {
  title: string;
  caption: string;
  cta: string;
  impressions: number;
  clicks: number;
  leads: number;
  conversions: number;
  conversionRate: number;
}

export interface ABTest {
  id: string;
  title: string;
  niche: string;
  network: SocialNetwork;
  status: 'active' | 'paused' | 'completed';
  variantA: ABTestVariant;
  variantB: ABTestVariant;
  variantC?: ABTestVariant;
  winnerVariant?: 'A' | 'B' | 'C' | 'pending';
  createdAt: string;
}

export interface ConversionReportPoint {
  date: string;
  chatbotInteractions: number;
  checkoutLinksSent: number;
  checkoutClicks: number;
  completedSales: number;
  revenue: number;
}

export interface PlatformConversionMetric {
  platform: 'Kiwify' | 'Caktos' | 'Hotmart' | 'Eduzz';
  chatbotLeads: number;
  checkoutClicks: number;
  salesCount: number;
  revenue: number;
  conversionRate: number;
}

export interface ConversionReportData {
  timeSeries: ConversionReportPoint[];
  platformBreakdown: PlatformConversionMetric[];
  totals: {
    chatbotInteractions: number;
    checkoutLinksSent: number;
    checkoutClicks: number;
    completedSales: number;
    totalRevenue: number;
    globalConversionRate: number;
  };
}

export interface TelegramInlineButton {
  id: string;
  label: string;
  action: 'buy_kiwify' | 'buy_hotmart' | 'buy_cakto' | 'download_pdf' | 'ask_question' | 'custom_link';
  url?: string;
  callbackData?: string;
}

export interface TelegramQualificationQuestion {
  id: string;
  stepNumber: number;
  question: string;
  options: {
    label: string;
    nextStep?: number;
    offerLink?: string;
  }[];
}

export interface TelegramBotConfig {
  enabled: boolean;
  botToken: string;
  botUsername: string;
  webhookUrl: string;
  bypassTiledesk: boolean; // Se true, vende direto sem Tiledesk
  welcomeMessage: string;
  pdfSampleName: string;
  pdfSampleUrl: string;
  defaultPlatform: 'kiwify' | 'hotmart' | 'cakto';
  kiwifyLink: string;
  hotmartLink: string;
  caktoLink: string;
  inlineButtons: TelegramInlineButton[];
  qualificationQuestions: TelegramQualificationQuestion[];
  customKeyboards: string[]; // Teclado customizado (ex: ["📖 Ver Amostra PDF", "🛒 Comprar Kiwify", "💬 Suporte"])
}

export interface TelegramSimulationMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  inlineButtons?: TelegramInlineButton[];
  mediaPdfUrl?: string;
  mediaPdfName?: string;
}

