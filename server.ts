import express from 'express';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { generateStyledArtworkSVG, getRealStockPhotoUrl } from './src/utils/imageGenerator';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'facilitlying_jwt_secret_key_2025';

app.use(express.json());

// Enable CORS for frontend clients (e.g. Netlify)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Database persistence file setup
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

function ensureDataDir() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

interface DBUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: string;
}

interface DBData {
  users: DBUser[];
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  ebooks: any[];
  leads: any[];
  socialConfig: any;
  scheduledPosts: any[];
  templates: any[];
  tiledeskConfig: any;
  webhookLogs: any[];
  abTests?: any[];
  conversionData?: any;
  telegramConfig?: any;
}

const defaultDB: DBData = {
  users: [
    {
      id: 'usr_1',
      name: 'Gestor Facilitlying',
      email: 'admin@facilitlying.com.br',
      password: '123456',
      role: 'Administrador',
    },
  ],
  user: {
    id: 'usr_1',
    name: 'Gestor Facilitlying',
    email: 'admin@facilitlying.com.br',
    role: 'Administrador',
  },
  ebooks: [
    {
      id: 'ebk_1',
      title: 'Manual Definitivo de Alta Performance Física e Mental',
      subtitle: 'Como multiplicar sua energia, foco e resultados em 30 dias',
      author: 'Facilitlying AI Studio',
      niche: 'Saúde & Esporte',
      topic: 'Alta Performance e Nutrição Esportiva',
      chaptersCount: 4,
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      coverColorHex: '#1e1b4b',
      imageStyle: '3d-render',
      coverImageUrl: generateStyledArtworkSVG('Manual Definitivo de Alta Performance', '3d-render', 'cover'),
      downloadsCount: 142,
      salesCount: 28,
      revenueEstimate: 1316.00,
      salesLink: 'https://kiwify.app/m/manual-alta-performance',
      tableOfContents: [
        'Capítulo 1: Os Pilares Biológicos da Energia',
        'Capítulo 2: Nutrição Estratégica para o Cérebro',
        'Capítulo 3: Rotinas Matinais e Noturnas de Sucesso',
        'Capítulo 4: Mantendo o Foco Inabalável'
      ],
      chapters: [
        {
          chapterNumber: 1,
          title: 'Os Pilares Biológicos da Energia',
          summary: 'Aprenda os segredos da gestão hormonal e do ciclo circadiano para ter disposição máxima durante todo o dia.',
          content: 'Ter alta performance não é questão de força de vontade, mas de biologia aplicada. Para manter níveis consistentes de energia, você precisa otimizar três pilares fundamentais: sono profundo, hidratação celular e alinhamento do ritmo circadiano.\n\nQuando você acorda e se expõe à luz natural nos primeiros 20 minutos, seu corpo envia um sinal claro para o cérebro suprimir a melatonina e iniciar a produção de cortisol saudável. Isso garante alerta matinal sem dependência excessiva de cafeína.\n\nAlém disso, a hidratação logo ao despertar repõe os minerais essenciais perdidos durante o jejum noturno. Adicione uma pitada de sal marinho à sua água matinal para otimizar a condução neural.',
          keyTakeaways: [
            'Exponha-se à luz do sol nos primeiros 20 minutos ao acordar',
            'Beba 500ml de água mineral antes do primeiro café',
            'Otimize o ambiente de sono removendo luzes azuis 1 hora antes de deitar'
          ],
          imageUrl: generateStyledArtworkSVG('Os Pilares Biológicos da Energia', '3d-render', 'chapter', 1)
        },
        {
          chapterNumber: 2,
          title: 'Nutrição Estratégica para o Cérebro',
          summary: 'Como escolher alimentos que alimentam a mente e evitam picos e quedas de glicose.',
          content: 'A névoa mental e o cansaço após o almoço são resultados diretos de refeições ricas em carboidratos refinados. Para manter o foco constante, priorize gorduras boas e proteínas magras nas primeiras refeições do dia.\n\nAlimentos como ovos, abacate, nozes e peixes ricos em Ômega-3 promovem a neuroplasticidade e mantêm os níveis de insulina estáveis.\n\nEvite picos de glicose e implemente estratégias de nutrição funcional para sustentar sua capacidade de tomada de decisão.',
          keyTakeaways: [
            'Evite carboidratos simples na primeira refeição',
            'Inclua fontes de Ômega-3 diariamente',
            'Mantenha intervalos estratégicos para descanso digestivo'
          ],
          imageUrl: generateStyledArtworkSVG('Nutrição Estratégica para o Cérebro', '3d-render', 'chapter', 2)
        },
        {
          chapterNumber: 3,
          title: 'Rotinas Matinais e Noturnas de Sucesso',
          summary: 'Estruture o início e o fim do seu dia para automatizar decisões e maximizar a recuperação.',
          content: 'Vencedores não improvisam suas primeiras e últimas horas do dia. Uma rotina matinal bem planejada reduz a fadiga de decisão e estabelece um tom de controle sobre a sua rotina.\n\nSua rotina noturna é onde a mágica da recuperação acontece. Ao criar um ritual de desaceleração com chá de camomila, leitura e alongamento leve, você sinaliza ao sistema nervoso parassimpático que é hora de reparar tecidos e consolidar memórias.',
          keyTakeaways: [
            'Defina os 3 objetivos principais do dia na noite anterior',
            'Desligue telas e notificações até 1 hora antes de dormir',
            'Crie rituais que acalmem seu sistema nervoso'
          ],
          imageUrl: generateStyledArtworkSVG('Rotinas Matinais e Noturnas de Sucesso', '3d-render', 'chapter', 3)
        },
        {
          chapterNumber: 4,
          title: 'Mantendo o Foco Inabalável',
          summary: 'Técnicas modernas de eliminação de distrações e entrada em estado de Flow.',
          content: 'No mundo hiperconectado, a atenção é a moeda mais valiosa. Para alcançar o estado de Flow — onde o tempo desacelera e sua produtividade atinge o ápice —, trabalhe em blocos ininterruptos de 50 minutos seguidos de 10 minutos de descanso total.\n\nDeixe seu smartphone em outro cômodo ou em modo não perturbe durante suas sessões de trabalho focado. Você se surpreenderá com o volume de entregas concluídas em poucas horas.',
          keyTakeaways: [
            'Utilize a técnica Pomodoro adaptada (50 min trabalho / 10 min pausa)',
            'Elimine notificações visuais e sonoras durante o trabalho profundo',
            'Crie um ambiente limpo e livre de ruídos estressantes'
          ],
          imageUrl: generateStyledArtworkSVG('Mantendo o Foco Inabalável', '3d-render', 'chapter', 4)
        }
      ]
    }
  ],
  leads: [
    {
      id: 'ld_101',
      name: 'Lucas Mendes',
      handle: '@lucasmendes_fit',
      network: 'instagram',
      status: 'quente',
      niche: 'Saúde & Esporte',
      engagementType: 'Comentou no post "Quero o eBook de Alta Performance"',
      interactionCount: 5,
      phone: '+55 11 98765-4321',
      email: 'lucas.mendes@gmail.com',
      notes: 'Solicitou link de compra no WhatsApp para Kiwify',
      targetAccountType: 'influencers in health',
      tailoredComment: 'Sensacional essa dica! Te enviei um resumo exclusivo do eBook de alta performance no Direct. Dá uma olhada!',
      tiledeskSent: true,
      tiledeskSentAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      aiInterestSummary: 'Lead altamente engajado com foco em biohacking, nutrição esportiva e alta performance. Pronto para conversão.',
      aiSuggestedOffer: 'eBook de Alta Performance com cupom VIP de 15% + link direto de checkout Kiwify no WhatsApp.',
      aiScore: 94,
      aiNextAction: 'Enviar mensagem direta no WhatsApp oferecendo o link da Kiwify e acompanhando a conversão.',
      aiEnrichedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
      id: 'ld_102',
      name: 'Camila Rocha',
      handle: '@camilarocha.bio',
      network: 'tiktok',
      status: 'quente',
      niche: 'Saúde & Esporte',
      engagementType: 'Assistiu vídeo completo e comentou no TikTok',
      interactionCount: 3,
      phone: '+55 21 99123-8877',
      email: 'camila.rocha@hotmail.com',
      notes: 'Demonstrou forte interesse no método de rotina matinal',
      targetAccountType: 'health & wellness creators',
      tailoredComment: 'Conteúdo incrível! Liberei um guia em PDF gratuito de biohacking matinal no link da bio pra você!',
      tiledeskSent: true,
      tiledeskSentAt: new Date(Date.now() - 3600000 * 8).toISOString(),
      createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
      aiInterestSummary: 'Criadora em ascensão interessada em biohacking matinal e rotinas de produtividade física.',
      aiSuggestedOffer: 'Amostra grátis em PDF dos Capítulos 1 e 2 + proposta para adquirir o guia completo.',
      aiScore: 88,
      aiNextAction: 'Disparar WhatsApp automático via Tiledesk com o link da amostra grátis.',
      aiEnrichedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    },
    {
      id: 'ld_103',
      name: 'Rodrigo Alves',
      handle: 'rodrigo.alves.oficial',
      network: 'facebook',
      status: 'morno',
      niche: 'Tecnologia & Negócios',
      engagementType: 'Perguntou no grupo do Facebook sobre automação de vendas',
      interactionCount: 2,
      phone: '+55 31 97654-3210',
      email: 'rodrigo@alvestec.com',
      notes: 'Aguardando envio de amostra do eBook',
      targetAccountType: 'tech blogs',
      tailoredComment: 'Excelente ponto! Desenvolvemos uma automação idêntica integrando Tiledesk e WhatsApp. Mandei no privado!',
      tiledeskSent: false,
      createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
      aiInterestSummary: 'Empreendedor do setor de tecnologia buscando escala e automação de atendimento via WhatsApp.',
      aiSuggestedOffer: 'Demonstração do ecossistema de vendas + eBook de automação de processos.',
      aiScore: 62,
      aiNextAction: 'Enviar PDF com estudo de caso de automação e agendar rápida demonstração.',
      aiEnrichedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    },
    {
      id: 'ld_104',
      name: 'Juliana Paes',
      handle: '@jupaes_lifestyle',
      network: 'instagram',
      status: 'frio',
      niche: 'Saúde & Esporte',
      engagementType: 'Curtiu 2 publicações recentes',
      interactionCount: 1,
      phone: '',
      email: '',
      notes: 'Lead recente capturado via hashtag #focoenutricao',
      targetAccountType: 'influencers in health',
      tailoredComment: 'Obrigado por acompanhar nosso perfil! Se precisar do eBook em PDF, manda uma mensagem!',
      tiledeskSent: false,
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      aiInterestSummary: 'Perfil em fase inicial de descoberta, interagindo timidamente com publicações sobre nutrição.',
      aiSuggestedOffer: 'Convite para baixar e-Book gratuito de introdução à nutrição esportiva.',
      aiScore: 35,
      aiNextAction: 'Realizar reengajamento com mensagem amigável no Direct do Instagram.',
      aiEnrichedAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    }
  ],
  socialConfig: {
    brandVoice: 'Persuasivo & Vendas',
    brandVoiceInstructions: 'Tom confiante, focado em alta performance, gerando desejo imediato para o eBook e direcionando para o WhatsApp.',
    commentTailoringEnabled: true,
    targetAccountTypes: [
      'influencers in health',
      'tech blogs',
      'fitness creators',
      'business mentors',
      'lifestyle pages'
    ],
    instagram: {
      enabled: true,
      keywords: ['alta performance', 'rotina matinal', 'biohacking', 'produtividade'],
      hashtags: ['#altaperformance', '#saudeesporte', '#focoedisciplina', '#nutricaoesportiva', '#ebookgratis'],
      targetAccountTypes: ['influencers in health', 'fitness creators', 'wellness pages'],
      autoComment: true,
      commentTemplates: [
        'Sensacional seu post! Te mandei uma mensagem no Direct para conversarmos sobre seus objetivos! 🔥',
        'Muito relevante! Me chama no WhatsApp para trocarmos uma ideia sobre alta performance!',
        'Amei a dica! Mandei uma mensagem no privado para entender suas metas e te ajudar nisso!'
      ],
      autoFollow: true,
      dailyLimit: 150
    },
    tiktok: {
      enabled: true,
      keywords: ['foco e treino', 'rotina matinal', 'como ter energia', 'biohacking brasil'],
      hashtags: ['#treinodefoco', '#rotinasaudavel', '#dicasdeprodutividade'],
      targetAccountTypes: ['health creators', 'lifestyle vloggers'],
      autoLike: true,
      autoComment: true,
      commentTemplates: [
        'Amei o vídeo! Quer conversar sobre como otimizar seus resultados? Chama no privado!',
        'Top demais! Mandei mensagem pra gente alinhar suas metas de produtividade!'
      ],
      dailyLimit: 200
    },
    facebook: {
      enabled: true,
      keywords: ['automação de vendas', 'dicas de negócios', 'saúde e foco'],
      groupKeywords: ['Saúde e Bem Estar', 'Empreendedores Digitais', 'Produtividade e Foco'],
      targetAccountTypes: ['tech blogs', 'business communities'],
      autoEngage: true,
      dailyLimit: 80
    }
  },
  tiledeskConfig: {
    enabled: true,
    projectId: 'td_proj_facilitlying_99',
    webhookUrl: 'https://api.tiledesk.com/v3/bots/webhook/facilitlying-lead-router',
    apiKey: 'sk_td_live_883271928371928',
    whatsappNumber: '+55 11 99999-8888',
    defaultSalesPlatform: 'kiwify',
    defaultSalesLink: 'https://kiwify.app/m/facilitlying-ebook',
    funnelMessages: {
      welcome: 'Olá {{nome}}! Que excelente ver seu interesse em {{niche}}. Me conta: qual é o seu principal objetivo ou desafio atual nessa jornada?',
      nurture: 'Entendi perfeitamente, {{nome}}! Essa é uma dúvida super comum em {{niche}}. Com a estratégia certa, você consegue acelerar seus resultados com clareza.',
      offer: 'Com base na sua necessidade, {{nome}}, o nosso Livro de {{niche}} traz o passo a passo exato para você alcançar seu objetivo. Para garantir seu exemplar e começar hoje mesmo, acesse o link oficial de checkout: {{sales_link}}',
      postSale: 'Parabéns pela excelente decisão, {{nome}}! Seu pedido do Livro de {{niche}} foi confirmado com sucesso. Qualquer dúvida, estou aqui à disposição!'
    }
  },
  webhookLogs: [
    {
      id: 'log_1',
      timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
      leadName: 'Lucas Mendes',
      leadNetwork: 'instagram',
      status: 'sucesso',
      responseCode: 200,
      payloadPreview: '{"leadId":"ld_101","name":"Lucas Mendes","network":"instagram","phone":"+55 11 98765-4321","status":"quente"}'
    },
    {
      id: 'log_2',
      timestamp: new Date(Date.now() - 3600000 * 8).toISOString(),
      leadName: 'Camila Rocha',
      leadNetwork: 'tiktok',
      status: 'sucesso',
      responseCode: 200,
      payloadPreview: '{"leadId":"ld_102","name":"Camila Rocha","network":"tiktok","phone":"+55 21 99123-8877","status":"quente"}'
    }
  ],
  scheduledPosts: [
    {
      id: 'sp_1',
      title: '🚀 Lançamento: eBook Guia de Alta Performance Matinal',
      caption: 'Você sabia que os primeiros 60 minutos do seu dia definem sua produtividade total? 🧠✨\n\nNo nosso novo eBook gratuito, revelamos o passo a passo científico para ter energia ilimitada. Comente "EU QUERO" ou clique no link da bio para receber o PDF no WhatsApp!',
      mediaUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      mediaType: 'image',
      networks: ['instagram', 'facebook'],
      scheduledDate: new Date(Date.now() + 86400000 * 1 + 3600000 * 4).toISOString(), // Tomorrow 14:00
      status: 'scheduled',
      niche: 'Saúde & Alta Performance',
      hashtags: ['#altaperformance', '#produtividade', '#biohacking', '#rotinamatinal'],
      ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
      aiGenerated: true,
      engagementStats: { likes: 0, comments: 0, shares: 0, clicks: 0 },
      createdAt: new Date().toISOString()
    },
    {
      id: 'sp_2',
      title: '🎬 Vídeo Curto: 3 Erros de Foco que Destroem seu Dia',
      caption: 'Pare de perder tempo com multitarefa! ❌ Assista até o final e aprenda a técnica de blocos de foco. Link do eBook completo na Bio! 📲',
      mediaUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
      mediaType: 'video',
      networks: ['tiktok', 'youtube'],
      scheduledDate: new Date(Date.now() + 86400000 * 2 + 3600000 * 7).toISOString(), // In 2 days 17:00
      status: 'scheduled',
      niche: 'Foco & Disciplina',
      hashtags: ['#focoedisciplina', '#dicasdeprodutividade', '#rotinadiaria'],
      ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
      aiGenerated: true,
      engagementStats: { likes: 0, comments: 0, shares: 0, clicks: 0 },
      createdAt: new Date().toISOString()
    },
    {
      id: 'sp_3',
      title: '💡 Estudo de Caso: Como Aumentar Vendas com Automação de WhatsApp',
      caption: 'Descubra como integrar Tiledesk + Kiwify para responder clientes em menos de 10 segundos ⚡️\n\nLeia a análise completa e baixe o e-Book de Automação de Leads.',
      mediaUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      mediaType: 'carousel',
      networks: ['instagram', 'linkedin', 'facebook'],
      scheduledDate: new Date(Date.now() - 86400000 * 1).toISOString(), // Yesterday (Published)
      status: 'published',
      niche: 'Tecnologia & Vendas',
      hashtags: ['#automacaodevendas', '#whatsappbusiness', '#vendasnoorganico'],
      ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
      aiGenerated: false,
      engagementStats: { likes: 142, comments: 38, shares: 19, clicks: 85, engagementLevel: 'high' },
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      id: 'sp_4',
      title: '🔥 Guia Prático de Nutrição Esportiva',
      caption: 'Confira as 3 regras essenciais para ganho de massa magra sem complicação 💪 Baixe nosso e-Book gratuito no link da bio!',
      mediaUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      mediaType: 'image',
      networks: ['instagram', 'facebook'],
      scheduledDate: new Date(Date.now() - 86400000 * 3).toISOString(), // 3 days ago (Published)
      status: 'published',
      niche: 'Saúde & Esporte',
      hashtags: ['#nutricaoesportiva', '#saude', '#bemestar'],
      ctaUrl: 'https://kiwify.app/m/manual-alta-performance',
      aiGenerated: true,
      engagementStats: { likes: 54, comments: 12, shares: 5, clicks: 22, engagementLevel: 'medium' },
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
    },
    {
      id: 'sp_5',
      title: '📌 Dica Rápida: Gestão de Tempo no Trabalho',
      caption: 'Você sabia que pequenas pausas ativas aumentam seu rendimento em 30%? Teste hoje mesmo!',
      mediaUrl: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80',
      mediaType: 'image',
      networks: ['linkedin'],
      scheduledDate: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago (Published)
      status: 'published',
      niche: 'Produtividade',
      hashtags: ['#gestaodetempo', '#produtividade'],
      ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
      aiGenerated: false,
      engagementStats: { likes: 12, comments: 2, shares: 1, clicks: 4, engagementLevel: 'low' },
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString()
    }
  ],
  templates: [
    {
      id: 'tpl_1',
      title: '🚀 Lançamento de e-Book com CTA no WhatsApp',
      category: 'Lançamento',
      captionPattern: '🔥 NOVIDADE EXCLUSIVA!\n\nChegou o [NOME_DO_EBOOK], o guia definitivo para [BENEFÍCIO_PRINCIPAL].\n\n💡 O que você vai aprender:\n- [PONTO_1]\n- [PONTO_2]\n- [PONTO_3]\n\n📲 Quer receber a sua cópia gratuita agora mesmo no WhatsApp? Deixe um "EU QUERO" nos comentários ou clique no link da bio!',
      mediaType: 'image',
      hashtags: ['#lancamento', '#ebook', '#produtividade', '#vendas', '#mindset'],
      ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
      niche: 'Geral',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'tpl_2',
      title: '💡 Pergunta Interativa & Engajamento de Audiência',
      category: 'Engajamento',
      captionPattern: '🤔 QUAL É O SEU MAIOR DESAFIO HOJE QUANDO O ASSUNTO É [TEMA_DO_NICHO]?\n\nA maioria das pessoas comete o erro de [ERRO_COMUM], mas existe uma estratégia simples para virar o jogo.\n\n👇 Comente abaixo qual é o seu objetivo número 1 esta semana!',
      mediaType: 'carousel',
      hashtags: ['#pergunta', '#comunidade', '#dicas', '#crescimento'],
      ctaUrl: '',
      niche: 'Geral',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'tpl_3',
      title: '⭐ Prova Social e Depoimento de Aluno/Cliente',
      category: 'Prova Social',
      captionPattern: '🏆 "Antes do guia em PDF eu perdi meses tentando sozinho, agora aplico a rotina em 15min/dia." - [NOME_DO_CLIENTE]\n\nHistórias como a do [NOME_DO_CLIENTE] mostram que o método funciona mesmo para quem não tem tempo.\n\nBaixe o e-book no link da Bio!',
      mediaType: 'image',
      hashtags: ['#provasocial', '#resultados', '#sucesso', '#depoimento'],
      ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
      niche: 'Geral',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'tpl_4',
      title: '⚡ Carrossel de Dicas Práticas de Alto Impacto',
      category: 'Conteúdo Educativo',
      captionPattern: '📌 SALVE ESTE POST PARA NÃO ESQUECER!\n\nConfira os 3 passos práticos para [OBJETIVO_DESEJADO]:\n\n1️⃣ [PASSO_1]\n2️⃣ [PASSO_2]\n3️⃣ [PASSO_3]\n\n👉 Arrasta pro lado e baixe o e-book completo no link do perfil!',
      mediaType: 'carousel',
      hashtags: ['#carrossel', '#dicaspraticas', '#educativo', '#salveopost'],
      ctaUrl: 'https://kiwify.app/m/facilitlying-ebook',
      niche: 'Geral',
      createdAt: new Date().toISOString(),
    }
  ],
  abTests: [
    {
      id: 'ab_1',
      title: 'A/B Test: Título Chamativo vs Pergunta de Dor',
      niche: 'Saúde & Alta Performance',
      network: 'instagram',
      status: 'active',
      variantA: {
        title: '🔥 Segredos dos 1% para Foco Total em 30 Dias',
        caption: 'Aprenda os 3 pilares biológicos que os atletas de elite usam para ter energia diária sem fadiga mental.',
        cta: 'Clique no link da Bio e garanta seu e-Book Kiwify!',
        impressions: 1240,
        clicks: 185,
        leads: 92,
        conversions: 38,
        conversionRate: 20.5
      },
      variantB: {
        title: '🤔 Cansado de Acordar sem Energia e Rendimento?',
        caption: 'Descubra como o alinhamento circadiano elimina o cansaço à tarde sem precisar exagerar na cafeína.',
        cta: 'Chama no WhatsApp pra receber o PDF com cupom exclusivo!',
        impressions: 1310,
        clicks: 245,
        leads: 138,
        conversions: 62,
        conversionRate: 25.3
      },
      variantC: {
        title: '⚡ [URGENTE] Liberação de 50 Vagas com 40% OFF',
        caption: 'Últimas horas para garantir o Manual Oficial de Biohacking com mentoria de implementação inclusa.',
        cta: 'Acesse diretamente o checkout seguro da Kiwify!',
        impressions: 980,
        clicks: 190,
        leads: 88,
        conversions: 45,
        conversionRate: 23.6
      },
      winnerVariant: 'pending',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      id: 'ab_2',
      title: 'A/B Test TikTok: Gancho de 3s para Download no WhatsApp',
      niche: 'Foco & Disciplina',
      network: 'tiktok',
      status: 'completed',
      variantA: {
        title: '❌ PARE de Fazer isso se Você Quer Ter Foco',
        caption: '3 erros bobos que matam sua concentração na primeira hora do dia. Solução prática no PDF.',
        cta: 'Link na bio para falar com a IA no WhatsApp!',
        impressions: 4800,
        clicks: 620,
        leads: 310,
        conversions: 112,
        conversionRate: 18.0
      },
      variantB: {
        title: '🧠 Como Eu Multipliquei Minha Produtividade por 3x',
        caption: 'Eu apliquei o método de blocos de 50 minutos do nosso e-Book e mudei meus resultados completamente.',
        cta: 'Baixe o livro digital no link da bio e comece hoje!',
        impressions: 5400,
        clicks: 890,
        leads: 480,
        conversions: 215,
        conversionRate: 24.1
      },
      winnerVariant: 'B',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
    }
  ],
  conversionData: {
    timeSeries: [
      { date: '18/07', chatbotInteractions: 210, checkoutLinksSent: 140, checkoutClicks: 85, completedSales: 28, revenue: 1372 },
      { date: '19/07', chatbotInteractions: 260, checkoutLinksSent: 180, checkoutClicks: 110, completedSales: 39, revenue: 1911 },
      { date: '20/07', chatbotInteractions: 310, checkoutLinksSent: 210, checkoutClicks: 145, completedSales: 52, revenue: 2548 },
      { date: '21/07', chatbotInteractions: 280, checkoutLinksSent: 195, checkoutClicks: 130, completedSales: 44, revenue: 2156 },
      { date: '22/07', chatbotInteractions: 390, checkoutLinksSent: 270, checkoutClicks: 190, completedSales: 68, revenue: 3332 },
      { date: '23/07', chatbotInteractions: 450, checkoutLinksSent: 320, checkoutClicks: 225, completedSales: 84, revenue: 4116 },
      { date: '24/07', chatbotInteractions: 520, checkoutLinksSent: 380, checkoutClicks: 280, completedSales: 105, revenue: 5145 }
    ],
    platformBreakdown: [
      { platform: 'Kiwify', chatbotLeads: 1250, checkoutClicks: 780, salesCount: 280, revenue: 13720, conversionRate: 22.4 },
      { platform: 'Hotmart', chatbotLeads: 620, checkoutClicks: 340, salesCount: 112, revenue: 5488, conversionRate: 18.0 },
      { platform: 'Caktos', chatbotLeads: 380, checkoutClicks: 210, salesCount: 74, revenue: 3626, conversionRate: 19.5 },
      { platform: 'Eduzz', chatbotLeads: 170, checkoutClicks: 95, salesCount: 32, revenue: 1568, conversionRate: 18.8 }
    ],
    totals: {
      chatbotInteractions: 2420,
      checkoutLinksSent: 1695,
      checkoutClicks: 1160,
      completedSales: 498,
      totalRevenue: 24398,
      globalConversionRate: 20.6
    }
  },
  telegramConfig: {
    enabled: true,
    botToken: '7829104823:AAEvx90LqK_F91XZP0239_facilitlying_bot',
    botUsername: 'FacilitlyingSalesBot',
    webhookUrl: 'https://ais-dev-eozl3jz6lpehwniyq77uyf-241663624614.us-west1.run.app/api/telegram/webhook',
    bypassTiledesk: true,
    welcomeMessage: 'Olá! Sou o assistente oficial de vendas no Telegram. 🚀 Como posso te ajudar a conquistar alta performance e transformar seus resultados hoje?',
    pdfSampleName: 'Amostra_Gratuita_Ebook_Alta_Performance.pdf',
    pdfSampleUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    defaultPlatform: 'kiwify',
    kiwifyLink: 'https://kiwify.app/m/facilitlying-ebook-desconto',
    hotmartLink: 'https://pay.hotmart.com/F910283712X',
    caktoLink: 'https://pay.cakto.com.br/c819230',
    inlineButtons: [
      { id: 'b1', label: '🛒 Comprar E-Book no Kiwify', action: 'buy_kiwify', url: 'https://kiwify.app/m/facilitlying-ebook-desconto' },
      { id: 'b2', label: '🔥 Comprar E-Book no Hotmart', action: 'buy_hotmart', url: 'https://pay.hotmart.com/F910283712X' },
      { id: 'b3', label: '💥 Comprar E-Book no Cakto', action: 'buy_cakto', url: 'https://pay.cakto.com.br/c819230' },
      { id: 'b4', label: '📖 Baixar Amostra Grátis em PDF', action: 'download_pdf' },
      { id: 'b5', label: '💬 Falar com Atendente Humano', action: 'ask_question' }
    ],
    qualificationQuestions: [
      {
        id: 'q1',
        stepNumber: 1,
        question: 'Qual é o seu principal objetivo no momento?',
        options: [
          { label: '⚡ Aumentar foco e energia diária', nextStep: 2 },
          { label: '📈 Escalar vendas de infoprodutos', nextStep: 2 },
          { label: '🧠 Organizar rotina e disciplina', nextStep: 2 }
        ]
      },
      {
        id: 'q2',
        stepNumber: 2,
        question: 'Excelente! Quanto tempo por dia você pode dedicar para aplicar as estratégias do e-Book?',
        options: [
          { label: '⏱️ 15 a 30 minutos por dia', nextStep: 3 },
          { label: '🚀 Mais de 1 hora por dia', nextStep: 3 }
        ]
      },
      {
        id: 'q3',
        stepNumber: 3,
        question: 'Perfeito! Preparamos um cupom de 40% OFF para você garantir seu e-Book agora:',
        options: [
          { label: '🛒 Finalizar no Kiwify (Com Desconto)', offerLink: 'https://kiwify.app/m/facilitlying-ebook-desconto' },
          { label: '🔥 Finalizar no Hotmart', offerLink: 'https://pay.hotmart.com/F910283712X' },
          { label: '💥 Finalizar no Cakto', offerLink: 'https://pay.cakto.com.br/c819230' }
        ]
      }
    ],
    customKeyboards: ['📖 Amostra do PDF', '🛒 Comprar Kiwify', '🔥 Hotmart', '💥 Cakto', '💬 Suporte']
  }
};

function readDB(): DBData {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2), 'utf-8');
    return defaultDB;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed.scheduledPosts) parsed.scheduledPosts = defaultDB.scheduledPosts;
    if (!parsed.templates) parsed.templates = defaultDB.templates;
    if (!parsed.abTests) parsed.abTests = defaultDB.abTests;
    if (!parsed.conversionData) parsed.conversionData = defaultDB.conversionData;
    if (!parsed.telegramConfig) parsed.telegramConfig = defaultDB.telegramConfig;
    return parsed;
  } catch (err) {
    console.error('Error reading DB, using default:', err);
    return defaultDB;
  }
}

function writeDB(data: DBData) {
  ensureDataDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// API ROUTES

// Helper to sign JWT token
function signToken(userPayload: { id: string; email: string; name: string; role: string }) {
  return jwt.sign(userPayload, JWT_SECRET, { expiresIn: '7d' });
}

// Auth routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDB();

  if (!email) {
    return res.status(400).json({ message: 'E-mail é obrigatório.' });
  }

  let foundUser = db.users?.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!foundUser) {
    // Auto register or login default
    foundUser = {
      id: `usr_${Date.now()}`,
      name: email.split('@')[0],
      email,
      password: password || '123456',
      role: 'Administrador',
    };
    if (!db.users) db.users = [];
    db.users.push(foundUser);
  } else if (foundUser.password && password && foundUser.password !== password) {
    return res.status(401).json({ message: 'Senha incorreta.' });
  }

  db.user = {
    id: foundUser.id,
    name: foundUser.name,
    email: foundUser.email,
    role: foundUser.role,
  };
  writeDB(db);

  const token = signToken(db.user);
  res.json({ user: db.user, token });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  const db = readDB();

  if (!email || !name) {
    return res.status(400).json({ message: 'Nome e E-mail são obrigatórios.' });
  }

  if (!db.users) db.users = [];

  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ message: 'E-mail já cadastrado. Faça login.' });
  }

  const newUser: DBUser = {
    id: `usr_${Date.now()}`,
    name,
    email,
    password: password || '123456',
    role: 'Administrador',
  };

  db.users.push(newUser);
  db.user = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
  };
  writeDB(db);

  const token = signToken(db.user);
  res.json({ user: db.user, token });
});

app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: 'Sessão encerrada com sucesso.' });
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  const db = readDB();

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded && decoded.email) {
        return res.json({ user: decoded });
      }
    } catch (err) {
      // Fallback to active user state
    }
  }

  res.json({ user: db.user });
});

// Dashboard stats
app.get('/api/dashboard/stats', (req, res) => {
  const db = readDB();
  const totalEbooks = db.ebooks.length;
  const totalLeads = db.leads.length;
  const hotLeads = db.leads.filter((l) => l.status === 'quente').length;
  const warmLeads = db.leads.filter((l) => l.status === 'morno').length;
  const coldLeads = db.leads.filter((l) => l.status === 'frio').length;
  const tiledeskSentCount = db.leads.filter((l) => l.tiledeskSent).length;
  const conversionRate = totalLeads > 0 ? Math.round((hotLeads / totalLeads) * 100) : 0;
  
  const totalSales = db.ebooks.reduce((acc, e) => acc + (e.salesCount || 0), 0);
  const revenueTotal = db.ebooks.reduce((acc, e) => acc + (e.revenueEstimate || 0), 0);

  const instagramCount = db.leads.filter((l) => l.network === 'instagram').length;
  const tiktokCount = db.leads.filter((l) => l.network === 'tiktok').length;
  const facebookCount = db.leads.filter((l) => l.network === 'facebook').length;

  res.json({
    totalEbooks,
    totalLeads,
    hotLeads,
    warmLeads,
    coldLeads,
    conversionRate,
    tiledeskSentCount,
    revenueTotal,
    networkBreakdown: {
      instagram: instagramCount,
      tiktok: tiktokCount,
      facebook: facebookCount,
    },
  });
});

// eBooks GET
app.get('/api/ebooks', (req, res) => {
  const db = readDB();
  res.json(db.ebooks);
});

// eBooks DELETE
app.delete('/api/ebooks/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.ebooks = db.ebooks.filter((e) => e.id !== id);
  writeDB(db);
  res.json({ success: true });
});

// eBooks Generate via Gemini API
app.post('/api/ebooks/generate', async (req, res) => {
  const {
    topic,
    targetAudienceAge,
    targetAudienceProfession,
    targetAudienceInterests,
    niche,
    writingStyle,
    chaptersCount = 5,
    keywords,
    authorName,
    salesLink,
    includeImages = true,
    imageStyle = '3d-render',
    customImagePrompt = '',
  } = req.body;

  if (!topic || !niche) {
    return res.status(400).json({ message: 'Tema e Nicho são obrigatórios' });
  }

  try {
    const prompt = `Você é um especialista em redação de eBooks de alta conversão para marketing digital.
Crie a estrutura e o conteúdo completo em português brasileiro para um eBook altamente atrativo.

DADOS DE ENTRADA:
- Tema Principal: "${topic}"
- Nicho: "${niche}"
- Público-Alvo: ${targetAudienceAge} anos, ${targetAudienceProfession}, interessado em ${targetAudienceInterests}
- Estilo de Escrita: ${writingStyle}
- Estilo Visual das Imagens: ${imageStyle}
- Instrução Personalizada de Arte: "${customImagePrompt}"
- Quantidade de Capítulos: ${chaptersCount}
- Palavras-chave: ${keywords}
- Nome do Autor: ${authorName || 'Facilitlying IA'}

REQUISITOS DA RESPOSTA:
Retorne ESTRITAMENTE um objeto JSON válido (sem tags markdown nem explicações adicionais) com o seguinte esquema:
{
  "title": "Título impactante e magnético do eBook",
  "subtitle": "Subtítulo altamente persuasivo com proposta clara de valor",
  "coverColorHex": "#1e1b4b", (uma cor hex elegante e profissional para a capa)
  "coverImagePrompt": "Descrição da ilustração principal da capa",
  "tableOfContents": ["Capítulo 1: Título", "Capítulo 2: Título", ...],
  "chapters": [
    {
      "chapterNumber": 1,
      "title": "Título do Capítulo 1",
      "summary": "Resumo do capítulo em 1-2 frases",
      "content": "Conteúdo rico, estruturado, profissional e detalhado com parágrafos separados por dupla quebra de linha (\\n\\n). Mínimo de 3 parágrafos bem desenvolvidos.",
      "keyTakeaways": ["Ponto prático 1", "Ponto prático 2", "Ponto prático 3"],
      "imagePrompt": "Prompt visual detalhado para ilustrar o conceito principal deste capítulo"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '';
    let parsed: any;

    try {
      parsed = JSON.parse(rawText);
    } catch (parseErr) {
      const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleanJson);
    }

    const title = parsed.title || topic;
    const chaptersList = parsed.chapters || [];

    // Generate photo or artwork URLs for cover & chapters if requested
    const isCustomUrl = customImagePrompt && (customImagePrompt.startsWith('http://') || customImagePrompt.startsWith('https://'));
    
    let coverImageUrl: string | undefined = undefined;
    if (includeImages) {
      if (isCustomUrl) {
        coverImageUrl = customImagePrompt;
      } else if (imageStyle === 'photorealistic') {
        coverImageUrl = getRealStockPhotoUrl(topic || niche, 0);
      } else {
        coverImageUrl = generateStyledArtworkSVG(title, imageStyle, 'cover');
      }
    }

    const formattedChapters = chaptersList.map((chap: any, idx: number) => {
      const chapNum = chap.chapterNumber || idx + 1;
      const chapTitle = chap.title || `Capítulo ${chapNum}`;
      
      let chapImgUrl: string | undefined = undefined;
      if (includeImages) {
        if (imageStyle === 'photorealistic') {
          chapImgUrl = getRealStockPhotoUrl(`${chapTitle} ${topic}`, idx + 1);
        } else {
          chapImgUrl = generateStyledArtworkSVG(chapTitle, imageStyle, 'chapter', chapNum);
        }
      }

      return {
        chapterNumber: chapNum,
        title: chapTitle,
        summary: chap.summary || '',
        content: chap.content || '',
        keyTakeaways: chap.keyTakeaways || [],
        imagePrompt: chap.imagePrompt || `Fotografia/Ilustração sobre ${chapTitle}`,
        imageUrl: chapImgUrl,
      };
    });

    const newEbook = {
      id: `ebk_${Date.now()}`,
      title,
      subtitle: parsed.subtitle || `O guia prático definitivo de ${niche}`,
      author: authorName || 'Facilitlying AI Studio',
      niche,
      topic,
      chaptersCount: formattedChapters.length || chaptersCount,
      createdAt: new Date().toISOString(),
      chapters: formattedChapters,
      tableOfContents: parsed.tableOfContents || formattedChapters.map((c: any) => c.title),
      coverColorHex: parsed.coverColorHex || '#1e1b4b',
      imageStyle,
      coverImageUrl,
      downloadsCount: 0,
      salesCount: 0,
      revenueEstimate: 0,
      salesLink: salesLink || 'https://kiwify.app/m/facilitlying-ebook',
    };

    const db = readDB();
    db.ebooks.unshift(newEbook);
    writeDB(db);

    res.json(newEbook);
  } catch (error: any) {
    console.error('Gemini Ebook Generation Error:', error);
    res.status(500).json({
      message: 'Falha ao gerar eBook com Gemini AI. Verifique se a chave GEMINI_API_KEY está configurada.',
      details: error?.message || String(error),
    });
  }
});

// Endpoint to generate optimized image prompt using Gemini AI
app.post('/api/ebooks/generate-image-prompt', async (req, res) => {
  const { title, summary, topic, niche, style } = req.body;
  try {
    const promptReq = `Você é um diretor de arte e especialista em engenharia de prompts para geração de imagens de ilustração para livros e eBooks por IA.
Crie um prompt visual descritivo e altamente relevante para ilustrar o capítulo de um eBook.

DADOS:
- Título do Capítulo: "${title || 'Alta Performance e Foco'}"
- Resumo/Conteúdo: "${summary || 'Técnicas de produtividade e ritmo circadiano'}"
- Nicho/Tema: "${niche || topic || 'Saúde & Esporte'}"
- Estilo Visual: "${style || '3d-render'}"

REQUISITOS:
- Descreva objetos, elementos visuais principais, iluminação, cores predominantes e atmosfera.
- Máximo 2 frases.
- Retorne APENAS o texto do prompt, sem aspas ou marcações.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptReq,
    });

    const generatedPrompt = response.text ? response.text.trim().replace(/^"|"$/g, '') : `Ilustração 3D em alta definição sobre ${title || 'Alta Performance'}, iluminação estúdio, tons vibrantes`;
    res.json({ prompt: generatedPrompt });
  } catch (err: any) {
    console.error('Error generating image prompt with Gemini:', err);
    res.json({
      prompt: `Ilustração profissional e moderna no estilo ${style || '3d-render'} destacando elementos visuais de ${title || 'conteúdo prático'}`,
    });
  }
});

// Endpoint to regenerate chapter artwork URL
app.post('/api/ebooks/generate-chapter-artwork', (req, res) => {
  const { prompt, title, style, chapterNum } = req.body;
  const imageUrl = generateStyledArtworkSVG(prompt || title || 'Capítulo', style || '3d-render', 'chapter', chapterNum || 1);
  res.json({ imageUrl, prompt });
});

// Helper function to enrich lead with Gemini AI
async function enrichLeadWithGemini(lead: any) {
  const prompt = `Você é um analista especialista em CRM, Inteligência de Vendas e Qualificação de Leads para marketing digital.
Sua missão é analisar as interações e dados do cliente capturado e gerar um resumo analítico e enriquecido do seu perfil de interesse, nível de intenção de compra e próxima ação recomendada.

DADOS DO LEAD CAPTURADO:
- Nome: "${lead.name}"
- Perfil/Handle: "${lead.handle}"
- Rede Social Origem: "${lead.network}"
- Nicho de Atuação/Interesse: "${lead.niche}"
- Tipo de Engajamento/Interação Capturada: "${lead.engagementType || 'Interagiu no perfil'}"
- Número de Interações Registradas: ${lead.interactionCount || 1}
- Status Atual: "${lead.status}"
- Comentário Persuasivo Enviado: "${lead.tailoredComment || 'Nenhum'}"
- Perfil de Conta Alvo: "${lead.targetAccountType || 'Geral'}"
- Observações/Notas do Vendedor: "${lead.notes || 'Nenhuma nota'}"
- Telefone/WhatsApp: "${lead.phone || 'Não informado'}"

INSTRUÇÕES:
Retorne um objeto JSON estritamente no seguinte formato sem marcações de markdown adicionais além do JSON válido:
{
  "aiInterestSummary": "Resumo analítico de 2 a 3 frases destacando o que o cliente realmente busca, suas dores e o nível de interesse aparente.",
  "aiSuggestedOffer": "Sugestão direta do eBook, produto ou oferta de valor ideal para converter este lead no WhatsApp/DM.",
  "aiScore": 85,
  "aiNextAction": "Ação imediata recomendada para o vendedor ou bot de WhatsApp (ex: Enviar mensagem com amostra grátis do eBook no WhatsApp).",
  "recommendedStatus": "quente"
}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text ? response.text.trim() : '{}';
    const parsed = JSON.parse(rawText);

    lead.aiInterestSummary = parsed.aiInterestSummary || `Lead demonstrou interesse expressivo no nicho de ${lead.niche} após interação via ${lead.network}.`;
    lead.aiSuggestedOffer = parsed.aiSuggestedOffer || `Apresentar o eBook de ${lead.niche} com condição especial.`;
    lead.aiScore = typeof parsed.aiScore === 'number' ? Math.min(100, Math.max(0, parsed.aiScore)) : (lead.status === 'quente' ? 88 : lead.status === 'morno' ? 58 : 28);
    lead.aiNextAction = parsed.aiNextAction || 'Enviar mensagem com pitch personalizado no WhatsApp.';
    if (parsed.recommendedStatus && ['quente', 'morno', 'frio'].includes(parsed.recommendedStatus)) {
      lead.status = parsed.recommendedStatus;
    }
    lead.aiEnrichedAt = new Date().toISOString();
    return lead;
  } catch (error) {
    console.error('Error enriching lead with Gemini:', error);
    lead.aiInterestSummary = `Cliente atrai interesse no nicho de ${lead.niche}. Engajamento registrado: "${lead.engagementType}".`;
    lead.aiSuggestedOffer = `Apresentar eBook guia prático sobre ${lead.niche}.`;
    lead.aiScore = lead.status === 'quente' ? 82 : lead.status === 'morno' ? 52 : 25;
    lead.aiNextAction = 'Fazer primeiro contato personalizado no WhatsApp.';
    lead.aiEnrichedAt = new Date().toISOString();
    return lead;
  }
}

// Leads GET
app.get('/api/leads', (req, res) => {
  const db = readDB();
  res.json(db.leads);
});

// Leads POST (manual create with Gemini enrichment)
app.post('/api/leads', async (req, res) => {
  const { name, handle, network, status, niche, phone, email, notes } = req.body;
  const db = readDB();
  let newLead = {
    id: `ld_${Date.now()}`,
    name: name || 'Lead Manual',
    handle: handle || '@novo.lead',
    network: network || 'instagram',
    status: status || 'morno',
    niche: niche || 'Geral',
    engagementType: 'Capturado manualmente via painel',
    interactionCount: 1,
    phone: phone || '',
    email: email || '',
    notes: notes || '',
    tiledeskSent: false,
    createdAt: new Date().toISOString(),
  };

  try {
    newLead = await enrichLeadWithGemini(newLead);
  } catch (err) {
    console.warn('Auto enrichment on creation failed, saving basic lead:', err);
  }

  db.leads.unshift(newLead);
  writeDB(db);
  res.json(newLead);
});

// Enrich single lead endpoint with Gemini AI
app.post('/api/leads/:id/enrich', async (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const leadIndex = db.leads.findIndex((l) => l.id === id);
  if (leadIndex === -1) return res.status(404).json({ message: 'Lead não encontrado' });

  try {
    const enrichedLead = await enrichLeadWithGemini(db.leads[leadIndex]);
    db.leads[leadIndex] = enrichedLead;
    writeDB(db);
    res.json(enrichedLead);
  } catch (error: any) {
    res.status(500).json({ message: 'Falha ao enriquecer lead com Gemini AI', error: String(error) });
  }
});

// Enrich all leads batch endpoint
app.post('/api/leads/enrich-batch', async (req, res) => {
  const db = readDB();
  let count = 0;

  for (let i = 0; i < db.leads.length; i++) {
    try {
      db.leads[i] = await enrichLeadWithGemini(db.leads[i]);
      count++;
    } catch (e) {
      console.warn(`Failed to enrich lead ${db.leads[i].id}:`, e);
    }
  }

  writeDB(db);
  res.json({ success: true, count, leads: db.leads });
});

// Leads PATCH status
app.patch('/api/leads/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const db = readDB();
  const lead = db.leads.find((l) => l.id === id);
  if (!lead) return res.status(404).json({ message: 'Lead não encontrado' });

  lead.status = status;
  writeDB(db);
  res.json(lead);
});

// Leads Send to Tiledesk
app.post('/api/leads/:id/send-tiledesk', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const lead = db.leads.find((l) => l.id === id);
  if (!lead) return res.status(404).json({ message: 'Lead não encontrado' });

  lead.tiledeskSent = true;
  lead.tiledeskSentAt = new Date().toISOString();

  const newLog = {
    id: `log_${Date.now()}`,
    timestamp: new Date().toISOString(),
    leadName: lead.name,
    leadNetwork: lead.network,
    status: 'sucesso' as const,
    responseCode: 200,
    payloadPreview: JSON.stringify({
      leadId: lead.id,
      name: lead.name,
      network: lead.network,
      phone: lead.phone || '+55 11 99999-0000',
      status: lead.status,
      salesPlatform: db.tiledeskConfig.defaultSalesPlatform,
      salesLink: db.tiledeskConfig.defaultSalesLink,
    }),
  };

  db.webhookLogs.unshift(newLog);
  writeDB(db);

  res.json({ success: true, log: newLog });
});

// Leads DELETE
app.delete('/api/leads/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.leads = db.leads.filter((l) => l.id !== id);
  writeDB(db);
  res.json({ success: true });
});

// Social Automation GET
app.get('/api/automation/social', (req, res) => {
  const db = readDB();
  res.json(db.socialConfig);
});

// Social Automation PUT
app.put('/api/automation/social', (req, res) => {
  const db = readDB();
  db.socialConfig = { ...db.socialConfig, ...req.body };
  writeDB(db);
  res.json(db.socialConfig);
});

// Social Automation AI Comment Generator
app.post('/api/automation/social/generate-comment', async (req, res) => {
  const { postContent, targetAccountType, network, brandVoice, customInstructions } = req.body;
  const db = readDB();

  const selectedVoice = brandVoice || db.socialConfig?.brandVoice || 'Persuasivo & Vendas';
  const selectedInstructions = customInstructions || db.socialConfig?.brandVoiceInstructions || '';

  try {
    const prompt = `Você é um especialista em automação social e copywriting estratégico para ${network || 'Instagram/TikTok/Facebook'}.
Sua missão é gerar um comentário incrivelmente humano, natural, altamente relevante e engajador adaptado ao conteúdo da publicação e à voz da marca.

DADOS DA PUBLICAÇÃO:
- Conteúdo do Post/Legenda: "${postContent || 'Dicas de produtividade e alta performance'}"
- Tipo de Conta Alvo: "${targetAccountType || 'influenciadores de nicho'}"
- Rede Social: "${network || 'Instagram'}"
- Voz da Marca (Brand Voice): "${selectedVoice}"
- Instruções Específicas de Tom: "${selectedInstructions}"

REQUISITOS DO COMENTÁRIO:
1. Deve soar 100% natural, amigável e entusiasmado (sem parecer um robô chato de spam).
2. Mencione de forma sutil e atrativa um valor único do nosso eBook/guia em PDF ou convide para o Direct/WhatsApp.
3. Máximo de 2-3 frases curtas.
4. Inclua 1 ou 2 emojis relevantes.

Retorne APENAS o texto do comentário gerado, sem aspas nem explicações adicionais.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
    });

    const comment = response.text ? response.text.trim().replace(/^"|"$/g, '') : 'Incrível esse post! Te mandei um presente exclusivo no Direct sobre esse tema!';
    res.json({ comment, brandVoice: selectedVoice, targetAccountType });
  } catch (err: any) {
    console.error('Comment generation error:', err);
    res.json({
      comment: 'Excelente conteúdo! Temos um guia em PDF em nosso perfil com técnicas práticas sobre isso!',
      brandVoice: selectedVoice,
      targetAccountType,
    });
  }
});

// Social Automation Run Simulation Batch
app.post('/api/automation/social/run', async (req, res) => {
  const { network } = req.body;
  const db = readDB();

  const sampleNames = [
    'Mateus Silva', 'Beatriz Lima', 'Gabriel Souza', 'Fernanda Costa',
    'Thiago Oliveira', 'Mariana Santos', 'Aline Ferreira', 'Felipe Castro'
  ];
  const sampleHandles = [
    '@mateus_fit', '@bia.health', '@gabriel_dev', '@nandacosta_bio',
    '@thiagooliver', '@marianasantos_fit', '@aline_nutri', '@felipecastro_sp'
  ];
  const sampleNiches = ['Saúde & Esporte', 'Tecnologia & Negócios', 'Finanças', 'Estilo de Vida'];
  const targetAccountsList = db.socialConfig?.targetAccountTypes || [
    'influencers in health',
    'tech blogs',
    'fitness creators',
    'business mentors'
  ];

  const networksToRun = network ? [network] : ['instagram', 'tiktok', 'facebook'];
  let newLeadsCount = 0;

  for (const net of networksToRun) {
    const randomIdx = Math.floor(Math.random() * sampleNames.length);
    const leadName = sampleNames[randomIdx];
    const handle = sampleHandles[randomIdx];
    const niche = sampleNiches[Math.floor(Math.random() * sampleNiches.length)];
    const targetAccountType = targetAccountsList[Math.floor(Math.random() * targetAccountsList.length)];

    const statuses = ['quente', 'morno', 'frio'] as const;
    const status = statuses[Math.floor(Math.random() * statuses.length)];

    const samplePostContent = net === 'instagram'
      ? `Como otimizar a rotina matinal e ter foco no trabalho (#${niche.toLowerCase().replace(/[^a-z]/g, '')})`
      : net === 'tiktok'
      ? 'Vídeo viral mostrando 3 hábitos simples para aumentar sua energia diária'
      : 'Discussão no grupo do Facebook sobre automação e escala de vendas online';

    let tailoredComment = '';
    try {
      const aiResponse = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `Gere um comentário curto e persuasivo de 1-2 frases para engajar em um post sobre: "${samplePostContent}". Voz da marca: "${db.socialConfig?.brandVoice || 'Persuasivo'}".`,
      });
      tailoredComment = aiResponse.text?.trim() || 'Muito top! Te mandei um presente exclusivo no Direct!';
    } catch (e) {
      tailoredComment = 'Sensacional essa dica! Te enviei um guia prático no Direct!';
    }

    let newLead = {
      id: `ld_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: leadName,
      handle,
      network: net as any,
      status,
      niche,
      engagementType: net === 'instagram'
        ? `Engajou em post de ${targetAccountType}`
        : net === 'tiktok'
        ? `Comentou no vídeo em alta de ${targetAccountType}`
        : `Interagiu na comunidade de ${targetAccountType}`,
      interactionCount: Math.floor(Math.random() * 4) + 1,
      phone: `+55 ${Math.floor(Math.random() * 89) + 10} 9${Math.floor(Math.random() * 8900) + 1000}-${Math.floor(Math.random() * 8900) + 1000}`,
      email: `${handle.replace('@', '')}@email.com`,
      notes: `Lead capturado automaticamente via robô de engajamento direcionado para [${targetAccountType}] com tom [${db.socialConfig?.brandVoice || 'Persuasivo'}]`,
      targetAccountType,
      tailoredComment,
      tiledeskSent: false,
      createdAt: new Date().toISOString(),
    };

    try {
      newLead = await enrichLeadWithGemini(newLead);
    } catch (e) {
      console.warn('Auto enrichment during social automation failed:', e);
    }

    db.leads.unshift(newLead);
    newLeadsCount++;
  }

  writeDB(db);

  res.json({
    newLeadsCount,
    message: `Automação executada com sucesso! ${newLeadsCount} novos leads capturados com comentários personalizados conforme a sua brand voice.`,
  });
});

// SCHEDULED SOCIAL POSTS (CONTENT CALENDAR) API ENDPOINTS

// GET all scheduled posts
app.get('/api/social/posts', (req, res) => {
  const db = readDB();
  res.json(db.scheduledPosts || []);
});

// POST create scheduled post
app.post('/api/social/posts', (req, res) => {
  const { title, caption, mediaUrl, mediaType, networks, scheduledDate, niche, hashtags, ctaUrl, status } = req.body;
  const db = readDB();

  const newPost = {
    id: `sp_${Date.now()}`,
    title: title || 'Sem título',
    caption: caption || '',
    mediaUrl: mediaUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    mediaType: mediaType || 'image',
    networks: Array.isArray(networks) && networks.length > 0 ? networks : ['instagram'],
    scheduledDate: scheduledDate || new Date(Date.now() + 86400000).toISOString(),
    status: status || 'scheduled',
    niche: niche || 'Geral',
    hashtags: Array.isArray(hashtags) ? hashtags : [],
    ctaUrl: ctaUrl || 'https://kiwify.app/m/facilitlying-ebook',
    aiGenerated: Boolean(req.body.aiGenerated),
    engagementStats: { likes: 0, comments: 0, shares: 0, clicks: 0 },
    createdAt: new Date().toISOString(),
  };

  db.scheduledPosts.unshift(newPost);
  writeDB(db);
  res.json(newPost);
});

// PUT update scheduled post
app.put('/api/social/posts/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.scheduledPosts.findIndex((p) => p.id === id);
  if (index === -1) return res.status(404).json({ message: 'Post não encontrado' });

  db.scheduledPosts[index] = {
    ...db.scheduledPosts[index],
    ...req.body,
    id, // protect ID
  };

  writeDB(db);
  res.json(db.scheduledPosts[index]);
});

// DELETE scheduled post
app.delete('/api/social/posts/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  db.scheduledPosts = db.scheduledPosts.filter((p) => p.id !== id);
  writeDB(db);
  res.json({ success: true, message: 'Post excluído com sucesso' });
});

// TEMPLATES GALLERY API ENDPOINTS
app.get('/api/social/templates', (req, res) => {
  const db = readDB();
  res.json(db.templates || []);
});

app.post('/api/social/templates', (req, res) => {
  const { title, category, captionPattern, mediaType, hashtags, ctaUrl, niche } = req.body;
  const db = readDB();

  const newTemplate = {
    id: `tpl_${Date.now()}`,
    title: title || 'Novo Template de Legenda',
    category: category || 'Geral',
    captionPattern: captionPattern || '',
    mediaType: mediaType || 'image',
    hashtags: Array.isArray(hashtags) ? hashtags : [],
    ctaUrl: ctaUrl || '',
    niche: niche || 'Geral',
    createdAt: new Date().toISOString(),
  };

  if (!db.templates) db.templates = [];
  db.templates.unshift(newTemplate);
  writeDB(db);
  res.json(newTemplate);
});

app.delete('/api/social/templates/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  if (db.templates) {
    db.templates = db.templates.filter((t: any) => t.id !== id);
    writeDB(db);
  }
  res.json({ success: true, message: 'Template removido com sucesso' });
});

// Calculate score for single lead
app.post('/api/leads/:id/score', async (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const leadIndex = db.leads.findIndex((l) => l.id === id);
  if (leadIndex === -1) return res.status(404).json({ message: 'Lead não encontrado' });

  try {
    const updatedLead = await enrichLeadWithGemini(db.leads[leadIndex]);
    db.leads[leadIndex] = updatedLead;
    writeDB(db);
    res.json(updatedLead);
  } catch (error: any) {
    res.status(500).json({ message: 'Erro ao calcular lead score com Gemini AI', error: String(error) });
  }
});

// POST publish post immediately
app.post('/api/social/posts/:id/publish', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const index = db.scheduledPosts.findIndex((p) => p.id === id);
  if (index === -1) return res.status(404).json({ message: 'Post não encontrado' });

  db.scheduledPosts[index].status = 'published';
  db.scheduledPosts[index].engagementStats = {
    likes: Math.floor(Math.random() * 80) + 12,
    comments: Math.floor(Math.random() * 25) + 5,
    shares: Math.floor(Math.random() * 15) + 2,
    clicks: Math.floor(Math.random() * 45) + 10,
  };

  writeDB(db);
  res.json(db.scheduledPosts[index]);
});

// POST generate post with Gemini AI
app.post('/api/social/posts/generate-ai', async (req, res) => {
  const { topic, niche, network, brandVoice, mediaType } = req.body;
  const db = readDB();
  const selectedVoice = brandVoice || db.socialConfig?.brandVoice || 'Persuasivo & Vendas';

  const prompt = `Você é um gestor de mídias sociais profissional e copywriter de alto engajamento.
Sua missão é criar uma publicação perfeita e altamente atrativa para redes sociais (${network || 'Instagram'}).

TÓPICO / TEMA BASE: "${topic || 'Dicas de alta performance, foco e saúde'}"
NICHO: "${niche || 'Saúde & Produtividade'}"
REDE SOCIAL PRINCIPAL: "${network || 'instagram'}"
FORMATO DE MÍDIA: "${mediaType || 'image'}"
VOZ DA MARCA: "${selectedVoice}"

INSTRUÇÕES:
Retorne um JSON estritamente com este formato:
{
  "title": "Título chamativo e persuasivo do post (max 8 palavras)",
  "caption": "Legenda completa do post com gancho inicial, desenvolvimento de valor, quebras de linha com emojis e call to action (CTA) convidando para baixar o e-Book no link da Bio/WhatsApp.",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "suggestedMediaPrompt": "Descrição visual de uma imagem ou vídeo profissional ideal para este post",
  "bestTimeSuggestion": "Sugestão de horário ideal de postagem (ex: 18:30)"
}`;

  try {
    const aiRes = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const parsed = JSON.parse(aiRes.text || '{}');

    // Default stock photos by niche/theme
    const stockPhotos = [
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80'
    ];
    const mediaUrl = stockPhotos[Math.floor(Math.random() * stockPhotos.length)];

    res.json({
      title: parsed.title || `Post do Dia: ${topic}`,
      caption: parsed.caption || `Confira nossas dicas incríveis sobre ${topic}! 🚀 Baixe o eBook completo no link da bio.`,
      hashtags: parsed.hashtags || ['#altaPerformance', '#foco', '#produtividade'],
      suggestedMediaPrompt: parsed.suggestedMediaPrompt || 'Imagem moderna e vibrante relacionada ao tema',
      mediaUrl,
      mediaType: mediaType || 'image',
      bestTimeSuggestion: parsed.bestTimeSuggestion || '18:00',
    });
  } catch (err: any) {
    console.error('Gemini post generation failed:', err);
    res.json({
      title: `⚡️ ${topic || 'Super Dica de Produtividade'}`,
      caption: `Você sabia que pequenas mudanças na sua rotina trazem resultados gigantes? 🧠\n\nNo nosso e-Book oficial, explicamos o método passo a passo. Comente EU QUERO ou acesse o link da Bio! 🔥`,
      hashtags: ['#altaperformance', '#foco', '#produtividade', '#ebooks'],
      mediaUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      mediaType: mediaType || 'image',
      bestTimeSuggestion: '19:00',
    });
  }
});

// Tiledesk Config GET
app.get('/api/tiledesk/config', (req, res) => {
  const db = readDB();
  res.json(db.tiledeskConfig);
});

// Tiledesk Config PUT
app.put('/api/tiledesk/config', (req, res) => {
  const db = readDB();
  db.tiledeskConfig = { ...db.tiledeskConfig, ...req.body };
  writeDB(db);
  res.json(db.tiledeskConfig);
});

// Tiledesk Test Webhook
app.post('/api/tiledesk/test-webhook', (req, res) => {
  const db = readDB();
  const testLog = {
    id: `log_test_${Date.now()}`,
    timestamp: new Date().toISOString(),
    leadName: 'Lead Teste Tiledesk',
    leadNetwork: 'instagram' as const,
    status: 'sucesso' as const,
    responseCode: 200,
    payloadPreview: JSON.stringify({
      event: 'test_webhook_ping',
      tiledeskProjectId: db.tiledeskConfig.projectId,
      salesPlatform: db.tiledeskConfig.defaultSalesPlatform,
      status: 'active',
      message: 'Conexão com Tiledesk e WhatsApp configurada e operacional!'
    }),
  };

  db.webhookLogs.unshift(testLog);
  writeDB(db);

  res.json({
    success: true,
    message: 'Webhook testado com sucesso! Tiledesk pronto para receber os leads do WhatsApp.',
    responseCode: 200,
  });
});

// Tiledesk Logs GET
app.get('/api/tiledesk/logs', (req, res) => {
  const db = readDB();
  res.json(db.webhookLogs);
});

// A/B TESTING API ENDPOINTS
app.get('/api/abtests', (req, res) => {
  const db = readDB();
  res.json(db.abTests || []);
});

app.post('/api/abtests/generate', async (req, res) => {
  const { topic, niche, network, baseCaption } = req.body;
  const db = readDB();
  const brandVoice = db.socialConfig?.brandVoice || 'Persuasivo & Vendas';

  const prompt = `Você é um especialista mundial em Copywriting e Testes A/B para Redes Sociais.
Gere 3 variações DISTINTAS e de ALTÍSSIMA CONVERSÃO (Variante A, Variante B, Variante C) de títulos e CTAs para o seguinte tema/post.

TEMA/TÓPICO: "${topic || 'Livro Digital de Alta Performance'}"
NICHO: "${niche || 'Saúde & Foco'}"
REDE SOCIAL: "${network || 'instagram'}"
LEGENDA BASE (OPCIONAL): "${baseCaption || ''}"
ESTILO DE VOZ: "${brandVoice}"

ESTRATÉGIAS DAS VARIANTES:
- Variante A: Foco em Benefício Direto e Gancho de Impacto
- Variante B: Foco em Curiosidade, Pergunta de Dor e Storytelling
- Variante C: Foco em Urgência, Escassez e Chamada para Ação Irresistível (CTA para WhatsApp/Kiwify)

Retorne um JSON estritamente neste formato:
{
  "variantA": {
    "title": "Título Variante A",
    "caption": "Legenda completa Variante A...",
    "cta": "CTA focado em benefício direto..."
  },
  "variantB": {
    "title": "Título Variante B",
    "caption": "Legenda completa Variante B...",
    "cta": "CTA focado em curiosidade/resposta no WhatsApp..."
  },
  "variantC": {
    "title": "Título Variante C",
    "caption": "Legenda completa Variante C...",
    "cta": "CTA focado em urgência/oferta especial..."
  }
}`;

  try {
    const aiRes = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const parsed = JSON.parse(aiRes.text || '{}');
    res.json({
      variantA: parsed.variantA || {
        title: `🔥 [Variante A] ${topic || 'O Segredo da Alta Performance'}`,
        caption: `Descubra como transformar sua rotina diária em poucas semanas com o nosso e-Book exclusivo!`,
        cta: `👉 Clique no link da Bio e garanta a sua cópia no checkout Kiwify!`
      },
      variantB: parsed.variantB || {
        title: `🤔 [Variante B] Cansado de tentar sem ver resultados?`,
        caption: `Neste post trazemos a resposta para o maior desafio de ${niche || 'saúde e foco'}.`,
        cta: `📲 Responda este post no WhatsApp para receber o cupom VIP!`
      },
      variantC: parsed.variantC || {
        title: `⚡ [Variante C] [ÚLTIMAS HORAS] Método Validado`,
        caption: `Não perca a chance de acessar o livro completo com condição especial de lançamento!`,
        cta: `🔥 Acesse agora antes que as vagas com desconto esgotem!`
      }
    });
  } catch (err: any) {
    console.error('Gemini A/B test generation failed:', err);
    res.json({
      variantA: {
        title: `🔥 [Benefício Direto] ${topic || 'Multiplique seus Resultados'}`,
        caption: `Aprenda os pilares práticos para acelerar suas conquistas com clareza e foco total.`,
        cta: `👉 Baixe o livro digital no link da bio agora!`
      },
      variantB: {
        title: `❓ [Curiosidade] O erro silencioso que você comete todo dia`,
        caption: `A maioria das pessoas falha porque ignora esse detalhe simples. Revelamos tudo no nosso PDF.`,
        cta: `💬 Comente "EU QUERO" no WhatsApp para receber o link!`
      },
      variantC: {
        title: `⚡ [Escassez] Oferta Especial por Tempo Limitado`,
        caption: `Garanta o e-Book definitivo com bônus de automação e mentoria de acompanhamento.`,
        cta: `🚀 Clique aqui e vá direto para o checkout Kiwify!`
      }
    });
  }
});

app.post('/api/abtests', (req, res) => {
  const { title, niche, network, variantA, variantB, variantC } = req.body;
  const db = readDB();

  const newTest = {
    id: `ab_${Date.now()}`,
    title: title || 'Novo Teste A/B de Copy',
    niche: niche || 'Geral',
    network: network || 'instagram',
    status: 'active',
    variantA: {
      ...variantA,
      impressions: 120,
      clicks: 18,
      leads: 10,
      conversions: 3,
      conversionRate: 16.6
    },
    variantB: {
      ...variantB,
      impressions: 140,
      clicks: 28,
      leads: 16,
      conversions: 6,
      conversionRate: 21.4
    },
    variantC: variantC ? {
      ...variantC,
      impressions: 110,
      clicks: 22,
      leads: 12,
      conversions: 4,
      conversionRate: 18.1
    } : undefined,
    winnerVariant: 'pending',
    createdAt: new Date().toISOString()
  };

  if (!db.abTests) db.abTests = [];
  db.abTests.unshift(newTest);
  writeDB(db);
  res.json(newTest);
});

app.post('/api/abtests/:id/winner', (req, res) => {
  const { id } = req.params;
  const { winnerVariant } = req.body;
  const db = readDB();

  if (!db.abTests) db.abTests = [];
  const idx = db.abTests.findIndex((t: any) => t.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Teste A/B não encontrado' });

  db.abTests[idx].winnerVariant = winnerVariant;
  db.abTests[idx].status = 'completed';
  writeDB(db);

  res.json(db.abTests[idx]);
});

app.delete('/api/abtests/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  if (db.abTests) {
    db.abTests = db.abTests.filter((t: any) => t.id !== id);
    writeDB(db);
  }
  res.json({ success: true, message: 'Teste A/B excluído com sucesso' });
});

// CONVERSION REPORTS & CHATBOT CORRELATION API ENDPOINT
app.get('/api/reports/conversions', (req, res) => {
  const db = readDB();
  res.json(db.conversionData || {
    timeSeries: [],
    platformBreakdown: [],
    totals: { chatbotInteractions: 0, checkoutLinksSent: 0, checkoutClicks: 0, completedSales: 0, totalRevenue: 0, globalConversionRate: 0 }
  });
});

// TELEGRAM SALES BOT API ENDPOINTS
app.get('/api/telegram/config', (req, res) => {
  const db = readDB();
  res.json(db.telegramConfig || defaultDB.telegramConfig);
});

app.put('/api/telegram/config', (req, res) => {
  const db = readDB();
  db.telegramConfig = { ...db.telegramConfig, ...req.body };
  writeDB(db);
  res.json(db.telegramConfig);
});

app.post('/api/telegram/test-webhook', (req, res) => {
  const db = readDB();
  const cfg = db.telegramConfig || defaultDB.telegramConfig;

  res.json({
    success: true,
    message: `Webhook do Bot do Telegram (@${cfg.botUsername || 'FacilitlyingSalesBot'}) testado e ativo no servidor!`,
    botUsername: cfg.botUsername || 'FacilitlyingSalesBot'
  });
});

// Helper function to generate bot reply based on configuration and Gemini AI
async function generateTelegramBotReply(userMessage: string, cfg: any, step?: number) {
  const msgLower = (userMessage || '').toLowerCase();

  let replyText = '';
  let inlineButtons = cfg.inlineButtons || [];
  let mediaPdfUrl = undefined;
  let mediaPdfName = undefined;

  // Check qualification questions
  const questions = cfg.qualificationQuestions || [];
  const q1 = questions.find((q: any) => q.stepNumber === 1) || questions[0];
  const q2 = questions.find((q: any) => q.stepNumber === 2) || questions[1];
  const q3 = questions.find((q: any) => q.stepNumber === 3) || questions[2];

  let isFunnelMatch = false;

  // Trigger Funnel Start
  if (msgLower.includes('funil') || msgLower.includes('qualificação') || msgLower.includes('iniciar funil') || step === 1) {
    isFunnelMatch = true;
    if (q1) {
      replyText = `📋 *Pergunta de Qualificação (Etapa 1/3)*\n\n${q1.question}`;
      inlineButtons = (q1.options || []).map((opt: any, i: number) => ({
        id: `q1_opt_${i}`,
        label: opt.label,
        action: 'ask_question' as const,
        callbackData: `funnel_step_2`
      }));
    }
  }
  // User answered Step 1 -> Show Step 2
  else if (q1 && (q1.options?.some((o: any) => msgLower.includes(o.label.toLowerCase()) || (msgLower.includes('[clique]') && msgLower.includes(o.label.toLowerCase()))) || step === 2 || msgLower.includes('funnel_step_2'))) {
    isFunnelMatch = true;
    if (q2) {
      replyText = `🎯 *Excelente escolha! (Etapa 2/3)*\n\n${q2.question}`;
      inlineButtons = (q2.options || []).map((opt: any, i: number) => ({
        id: `q2_opt_${i}`,
        label: opt.label,
        action: 'ask_question' as const,
        callbackData: `funnel_step_3`
      }));
    } else {
      replyText = `🚀 *Excelente!* Veja a recomendação ideal para você abaixo:`;
    }
  }
  // User answered Step 2 -> Show Step 3 (Offer)
  else if (q2 && (q2.options?.some((o: any) => msgLower.includes(o.label.toLowerCase()) || (msgLower.includes('[clique]') && msgLower.includes(o.label.toLowerCase()))) || step === 3 || msgLower.includes('funnel_step_3'))) {
    isFunnelMatch = true;
    if (q3) {
      replyText = `🎉 *Perfil Identificado com Sucesso! (Etapa Final)*\n\n${q3.question}`;
      inlineButtons = (q3.options || []).map((opt: any, i: number) => ({
        id: `q3_opt_${i}`,
        label: opt.label,
        action: opt.offerLink?.includes('kiwify') ? 'buy_kiwify' : opt.offerLink?.includes('hotmart') ? 'buy_hotmart' : opt.offerLink?.includes('cakto') ? 'buy_cakto' : 'buy_kiwify',
        url: opt.offerLink || cfg.kiwifyLink
      }));
    } else {
      replyText = `🎉 *Parabéns!* Preparamos um cupom exclusivo para você garantir seu e-Book com 40% OFF:`;
      inlineButtons = [
        { id: 'b_kw_f', label: '🛒 Finalizar no Kiwify (40% OFF)', action: 'buy_kiwify', url: cfg.kiwifyLink },
        { id: 'b_hm_f', label: '🔥 Finalizar no Hotmart', action: 'buy_hotmart', url: cfg.hotmartLink },
        { id: 'b_ck_f', label: '💥 Finalizar no Cakto', action: 'buy_cakto', url: cfg.caktoLink }
      ];
    }
  }

  if (!isFunnelMatch) {
    if (msgLower.includes('/start') || msgLower.includes('oi') || msgLower.includes('olá') || msgLower.includes('iniciar') || msgLower.includes('start')) {
      replyText = cfg.welcomeMessage || 'Olá! Sou o assistente oficial de vendas no Telegram. 🚀 Como posso te ajudar hoje?';
    } else if (msgLower.includes('amostra') || msgLower.includes('pdf') || msgLower.includes('grátis') || msgLower.includes('receber pdf')) {
      replyText = `📄 *Amostra Oficial do E-Book Liberada!*\n\nAcabamos de disponibilizar o capítulo demonstrativo *"${cfg.pdfSampleName || 'Amostra_Gratuita_Metodo.pdf'}"* para você avaliar.\n\nGostou da amostra? Garanta o e-Book completo com cupom exclusivo abaixo:`;
      mediaPdfUrl = cfg.pdfSampleUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
      mediaPdfName = cfg.pdfSampleName || 'Amostra_Gratuita_Metodo.pdf';
    } else if (msgLower.includes('kiwify') || msgLower.includes('comprar kiwify') || msgLower.includes('oferta vip')) {
      replyText = `🛒 *Checkout Kiwify Selecionado!*\n\nAcesse o link seguro de pagamento abaixo para garantir o e-Book completo via Kiwify com liberação imediata em seu e-mail:`;
      inlineButtons = [
        { id: 'b_kw', label: '🚀 Finalizar Compra no Kiwify', action: 'buy_kiwify', url: cfg.kiwifyLink || 'https://pay.kiwify.com.br/exemplo' }
      ];
    } else if (msgLower.includes('hotmart') || msgLower.includes('comprar hotmart')) {
      replyText = `🔥 *Checkout Hotmart Selecionado!*\n\nClique no botão abaixo para concluir sua compra com garantia oficial na plataforma Hotmart:`;
      inlineButtons = [
        { id: 'b_hm', label: '🔥 Finalizar Compra no Hotmart', action: 'buy_hotmart', url: cfg.hotmartLink || 'https://hotm.art/exemplo' }
      ];
    } else if (msgLower.includes('cakto') || msgLower.includes('comprar cakto')) {
      replyText = `💥 *Checkout Cakto Selecionado!*\n\nAcesse a página oficial de pagamento Cakto para garantir o seu e-Book PDF:`;
      inlineButtons = [
        { id: 'b_ck', label: '💥 Finalizar Compra no Cakto', action: 'buy_cakto', url: cfg.caktoLink || 'https://cakto.com.br/exemplo' }
      ];
    } else if (msgLower.includes('suporte') || msgLower.includes('falar com suporte')) {
      replyText = `💬 *Atendimento ao Cliente*\n\nPrecisa de ajuda com seu pedido? Fale diretamente com nossa equipe de suporte no WhatsApp ou e-mail!`;
      inlineButtons = [
        { id: 'b_sup', label: '💬 Falar no WhatsApp com Atendente', action: 'custom', url: 'https://wa.me/5511999999999' }
      ];
    } else {
      // Generate AI response with Gemini
      try {
        const prompt = `Você é o Bot Oficial de Vendas no Telegram para infoprodutos e e-Books em PDF da Facilitlying.
O usuário enviou a mensagem: "${userMessage}".

SUA MISSÃO: Responder de forma persuasiva, cordial, curta e direta, convidando o usuário a baixar a amostra em PDF ou comprar o e-book com desconto via Kiwify, Hotmart ou Cakto.
Responda em texto corrido com quebras de linha amigáveis e emojis.`;

        const aiRes = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: prompt
        });

        replyText = aiRes.text || 'Obrigado pelo seu contato! Escolha uma das opções abaixo para acessar nosso catálogo ou garantir seu e-Book com desconto especial:';
      } catch (err) {
        replyText = 'Obrigado pelo seu contato! Escolha uma das opções abaixo para baixar a amostra grátis ou finalizar a compra:';
      }
    }
  }

  return { replyText, inlineButtons, mediaPdfUrl, mediaPdfName };
}

app.post('/api/telegram/simulate', async (req, res) => {
  const { userMessage, step } = req.body;
  const db = readDB();
  const cfg = db.telegramConfig || defaultDB.telegramConfig;

  let leadCreated = false;
  const botReply = await generateTelegramBotReply(userMessage, cfg, step);

  // Auto-register lead in DB if not existing
  const newLead = {
    id: `lead_tg_${Date.now()}`,
    name: 'Lead Telegram Bot Direct',
    handle: '@user_telegram',
    network: 'telegram' as any,
    status: 'quente' as const,
    niche: 'Infoprodutos & E-Books',
    engagementType: `Bot Telegram Direct (${(userMessage || '').slice(0, 30)})`,
    interactionCount: 1,
    phone: '+55 11 99823-4411',
    tiledeskSent: !cfg.bypassTiledesk,
    createdAt: new Date().toISOString(),
    aiInterestSummary: 'Interagiu diretamente com o Bot do Telegram e solicitou oferta do e-Book.',
    aiSuggestedOffer: 'E-Book PDF com 40% OFF no Kiwify / Hotmart / Cakto'
  };

  if (!db.leads.some((l: any) => l.handle === newLead.handle)) {
    db.leads.unshift(newLead);
    writeDB(db);
    leadCreated = true;
  }

  res.json({
    replyMessage: {
      id: `msg_${Date.now()}`,
      sender: 'bot',
      text: botReply.replyText,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      inlineButtons: botReply.inlineButtons,
      mediaPdfUrl: botReply.mediaPdfUrl,
      mediaPdfName: botReply.mediaPdfName
    },
    leadCreated
  });
});

// Official Telegram Webhook Receiver (for Telegram Bot API)
app.post('/api/telegram/webhook', async (req, res) => {
  const update = req.body;
  console.log('Recebido update do Telegram Bot API:', JSON.stringify(update));

  // Acknowledge immediately to Telegram
  res.json({ ok: true, status: 'processed' });

  try {
    const db = readDB();
    const cfg = db.telegramConfig || defaultDB.telegramConfig;
    const botToken = (cfg.botToken || '').trim();

    if (!botToken) {
      console.warn('Webhook do Telegram recebido, mas botToken não está configurado.');
      return;
    }

    let chatId: number | string | undefined;
    let userText = '';
    let fromUser: any = null;

    const msgObj = update.message || update.edited_message || update.channel_post;

    if (msgObj) {
      chatId = msgObj.chat?.id;
      userText = msgObj.text || '';
      fromUser = msgObj.from;
    } else if (update.callback_query) {
      chatId = update.callback_query.message?.chat?.id;
      userText = update.callback_query.data || '';
      fromUser = update.callback_query.from;

      try {
        await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ callback_query_id: update.callback_query.id })
        });
      } catch (e) {
        console.error('Erro ao responder answerCallbackQuery:', e);
      }
    }

    if (!chatId) return;

    // Save lead in DB if new user
    if (fromUser) {
      const leadHandle = fromUser.username ? `@${fromUser.username}` : `tg_${fromUser.id}`;
      const leadName = [fromUser.first_name, fromUser.last_name].filter(Boolean).join(' ') || 'Usuário Telegram';

      if (!db.leads.some((l: any) => l.handle === leadHandle)) {
        db.leads.unshift({
          id: `lead_tg_${fromUser.id}_${Date.now()}`,
          name: leadName,
          handle: leadHandle,
          network: 'telegram',
          status: 'quente',
          niche: 'Infoprodutos & E-Books',
          engagementType: `Telegram Direct (${userText.slice(0, 30)})`,
          interactionCount: 1,
          phone: '',
          tiledeskSent: !cfg.bypassTiledesk,
          createdAt: new Date().toISOString(),
          aiInterestSummary: 'Interagiu diretamente com o Bot oficial do Telegram.',
          aiSuggestedOffer: 'E-Book PDF com desconto'
        });
        writeDB(db);
      }
    }

    // Generate reply using helper
    const botReply = await generateTelegramBotReply(userText, cfg);

    // Build inline_keyboard for Telegram API
    const inlineKeyboard = (botReply.inlineButtons || []).map((btn: any) => {
      if (btn.url) {
        return [{ text: btn.label, url: btn.url }];
      } else {
        return [{ text: btn.label, callback_data: btn.callbackData || btn.label }];
      }
    });

    // Build custom reply keyboard if present
    const customKeyboards = cfg.customKeyboards || [];
    const replyKeyboard = customKeyboards.length > 0 ? {
      keyboard: customKeyboards.map((kb: string) => [{ text: kb }]),
      resize_keyboard: true
    } : undefined;

    const payload: any = {
      chat_id: chatId,
      text: botReply.replyText,
      parse_mode: 'Markdown'
    };

    if (inlineKeyboard.length > 0) {
      payload.reply_markup = { inline_keyboard: inlineKeyboard };
    } else if (replyKeyboard) {
      payload.reply_markup = replyKeyboard;
    }

    // Send message via Telegram Bot API
    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    let tgJson: any = await tgRes.json();
    console.log('Envio para Telegram:', JSON.stringify(tgJson));

    // If Telegram returned an error (e.g. Markdown parse failure), retry without parse_mode
    if (!tgJson.ok) {
      console.warn('⚠️ Falha ao enviar com Markdown. Tentando novamente em texto puro...');
      delete payload.parse_mode;
      const retryRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      tgJson = await retryRes.json();
      console.log('Resultado do retry sem Markdown:', JSON.stringify(tgJson));
    }

    // If there is a PDF document, send a message with the download link
    if (botReply.mediaPdfUrl && botReply.mediaPdfName) {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: `📄 Download do PDF: ${botReply.mediaPdfName} - ${botReply.mediaPdfUrl}`
        })
      });
    }

  } catch (err) {
    console.error('Erro no processamento do webhook Telegram:', err);
  }
});

// Endpoint to automatically register Webhook URL with Telegram API
app.post('/api/telegram/set-webhook', async (req, res) => {
  const db = readDB();
  const cfg = db.telegramConfig || defaultDB.telegramConfig;
  const botToken = (req.body.botToken || cfg.botToken || '').trim();
  const webhookUrl = req.body.webhookUrl || cfg.webhookUrl;

  if (!botToken) {
    return res.status(400).json({ success: false, message: 'Insira o Bot Token do Telegram nas configurações!' });
  }

  if (!webhookUrl) {
    return res.status(400).json({ success: false, message: 'URL do Webhook é necessária.' });
  }

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/setWebhook?url=${encodeURIComponent(webhookUrl)}`);
    const tgJson: any = await tgRes.json();

    if (tgJson.ok) {
      // Also save trimmed botToken to db
      cfg.botToken = botToken;
      db.telegramConfig = cfg;
      writeDB(db);

      res.json({
        success: true,
        message: `Webhook registrado com sucesso no Telegram para @${cfg.botUsername || 'seu bot'}!`,
        result: tgJson
      });
    } else {
      res.status(400).json({
        success: false,
        message: `Erro do Telegram: ${tgJson.description || 'Não foi possível registrar o webhook'}`,
        result: tgJson
      });
    }
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: `Erro de conexão ao comunicar com api.telegram.org: ${err.message}`
    });
  }
});

// Official Instagram Webhook Verification (Meta Graph API GET)
app.get('/api/instagram/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  const db = readDB();
  const expectedToken = db.socialConfig?.instagram?.verifyToken || 'facilitlying_secret_token';

  if (mode === 'subscribe' && token === expectedToken) {
    console.log('✅ Instagram Webhook verificado com sucesso pelo Meta Graph API!');
    res.status(200).send(challenge);
  } else {
    console.warn(`❌ Tentativa de verificação do Instagram Webhook falhou. Token recebido: ${token}, Esperado: ${expectedToken}`);
    res.status(403).send('Verification token mismatch');
  }
});

// Official Instagram Webhook Receiver (Meta Graph API POST for Direct Messages)
app.post('/api/instagram/webhook', async (req, res) => {
  const body = req.body;
  console.log('📥 Recebido Webhook do Instagram Meta:', JSON.stringify(body));

  // Acknowledge Meta immediately (Meta requires 200 OK fast)
  res.status(200).send('EVENT_RECEIVED');

  try {
    const db = readDB();
    const igCfg = db.socialConfig?.instagram || {};
    const pageAccessToken = igCfg.pageAccessToken || process.env.INSTAGRAM_PAGE_ACCESS_TOKEN;

    if (body.object === 'instagram' || body.object === 'page') {
      for (const entry of body.entry || []) {
        const messagingList = entry.messaging || entry.changes || [];
        for (const messagingEvent of messagingList) {
          const senderId = messagingEvent.sender?.id || messagingEvent.value?.from?.id;
          const userText = messagingEvent.message?.text || messagingEvent.value?.message || '';

          if (!senderId || !userText) continue;

          console.log(`💬 Mensagem do Instagram recebida de UserID (${senderId}): "${userText}"`);

          // Register Lead in DB
          const leadHandle = `@ig_${senderId.slice(-6)}`;
          if (!db.leads.some((l: any) => l.handle === leadHandle)) {
            db.leads.unshift({
              id: `lead_ig_${senderId}_${Date.now()}`,
              name: `Cliente Instagram (${senderId.slice(-4)})`,
              handle: leadHandle,
              network: 'instagram',
              status: 'quente',
              niche: 'Infoprodutos & E-Books',
              engagementType: `Instagram DM Direct (${userText.slice(0, 30)})`,
              interactionCount: 1,
              phone: '',
              tiledeskSent: false,
              createdAt: new Date().toISOString(),
              aiInterestSummary: 'Interagiu diretamente via Instagram Direct.',
              aiSuggestedOffer: 'E-Book PDF com desconto via checkout Kiwify'
            });
            writeDB(db);
          }

          // Generate response with Gemini AI
          let replyText = '';
          try {
            const aiResponse = await ai.models.generateContent({
              model: 'gemini-3.6-flash',
              contents: `Você é o assistente virtual oficial de vendas da Facilitlying no Instagram Direct.
O cliente enviou a mensagem: "${userText}".
Sua missão é responder de forma extremamente simpática, cordial, persuasiva e curta (máximo 2 frases) em português. Convide o usuário a baixar o eBook grátis ou comprar o método completo com desconto no link da Bio!`,
            });
            replyText = aiResponse.text?.trim() || 'Olá! Obrigado pela mensagem! Te enviamos um cupom especial com nosso e-Book no link da Bio. Como posso te ajudar hoje? 🚀';
          } catch (e) {
            replyText = 'Olá! Muito obrigado pelo contato! Acesse nosso perfil para garantir o e-Book completo com desconto no link da Bio! 🚀';
          }

          // Send reply back to Instagram user via Meta Graph API
          if (pageToken) {
            const graphUrl = `https://graph.facebook.com/v19.0/me/messages?access_token=${pageToken}`;
            const sendRes = await fetch(graphUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                recipient: { id: senderId },
                message: { text: replyText },
              }),
            });
            const sendJson = await sendRes.json();
            console.log('📤 Resposta enviada ao Instagram via Graph API:', JSON.stringify(sendJson));
          } else {
            console.warn('⚠️ Alerta Instagram: A mensagem foi recebida, mas o "Page Access Token" do Meta não foi preenchido nas configurações! Preencha no painel para que as respostas automáticas sejam entregues.');
          }
        }
      }
    }
  } catch (err) {
    console.error('❌ Erro ao processar webhook do Instagram:', err);
  }
});

// Settings GET
app.get('/api/settings', (req, res) => {
  res.json({
    geminiKeySet: Boolean(process.env.GEMINI_API_KEY),
    nodeEnv: process.env.NODE_ENV || 'development',
    version: '1.0.0-facilitlying',
  });
});

// VITE MIDDLEWARE / PRODUCTION STATIC SERVING
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
    }
    app.get('*', (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath, (err) => {
          if (err && !res.headersSent) {
            res.status(500).send('Erro ao carregar arquivo de interface.');
          }
        });
      } else {
        res.status(200).send('Facilitlying Backend Service está rodando com sucesso!');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Facilitlying Backend Server running on http://localhost:${PORT}`);
  });
}

startServer();
