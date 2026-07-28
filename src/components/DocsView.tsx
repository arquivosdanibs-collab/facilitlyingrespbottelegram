import React from 'react';
import {
  HelpCircle,
  BookOpen,
  Key,
  Webhook,
  DollarSign,
  Share2,
  Terminal,
  CheckCircle2,
  Copy,
  Code,
  Send
} from 'lucide-react';

export const DocsView: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto text-left">
      
      {/* Header */}
      <div className="border-b border-slate-700/50 pb-5">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold mb-2">
          <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
          <span>Manual de Instruções e Integrações</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Guia de Instalação e Uso do Facilitlying
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Aprenda a configurar a API Gemini, Webhooks do Tiledesk, plataformas de checkout e estratégias de automação de leads.
        </p>
      </div>

      <div className="space-y-8 text-xs text-slate-300 leading-relaxed">
        
        {/* SECTION 1: GEMINI API KEY */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-3 shadow-lg">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-2">
            <Key className="w-4 h-4 text-sky-400" />
            <span>1. Configuração da Chave da API Gemini (Google AI Studio)</span>
          </h2>
          <p>
            O Facilitlying utiliza a biblioteca oficial <code className="text-sky-300 bg-slate-800/50 px-1.5 py-0.5 rounded">@google/genai</code> para conectar com o modelo <strong>gemini-2.5-flash</strong> no servidor.
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-300">
            <li>Acesse o <strong>Google AI Studio</strong> (https://aistudio.google.com/) para obter sua API Key gratuita.</li>
            <li>No arquivo <code className="text-slate-200 bg-slate-800/50 px-1 py-0.5 rounded">.env</code> do servidor ou no painel <strong>Settings &gt; Secrets</strong> do AI Studio, adicione a variável:</li>
          </ul>
          <div className="p-3 rounded-xl bg-slate-800/50 font-mono text-sky-300 border border-slate-700">
            GEMINI_API_KEY="SUA_CHAVE_GEMINI_AQUI"
          </div>
        </div>

        {/* SECTION 2: TILEDESK WEBHOOK */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-3 shadow-lg">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-2">
            <Webhook className="w-4 h-4 text-emerald-400" />
            <span>2. Configuração do Webhook do Tiledesk</span>
          </h2>
          <p>
            O Tiledesk é responsável por conectar os leads capturados do Instagram, TikTok e Facebook ao seu fluxo de atendimento automatizado no WhatsApp.
          </p>
          <ol className="list-decimal list-inside space-y-1.5 pl-2 text-slate-300">
            <li>Crie uma conta gratuita no Tiledesk (https://tiledesk.com) e crie um projeto.</li>
            <li>Conecte seu WhatsApp ao Tiledesk no menu <strong>Integrations &gt; WhatsApp Business API</strong>.</li>
            <li>No Facilitlying, vá para a aba <strong>Funil Tiledesk & WhatsApp</strong>, insira seu <strong>ID de Projeto</strong> e cole a <strong>URL do Webhook</strong> gerada pelo Tiledesk.</li>
            <li>Clique em <strong>Testar Conexão Webhook</strong> para validar o envio de payloads em formato JSON.</li>
          </ol>
        </div>

        {/* SECTION 3: SALES PLATFORMS */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-3 shadow-lg">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>3. Conexão com Plataformas de Vendas (Kiwify, Hotmart, Monetizze)</span>
          </h2>
          <p>
            Para monetizar seus eBooks, insira os links das suas ofertas cadastradas em plataformas de checkout:
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-300">
            <li><strong>Kiwify / Hotmart / Monetizze / Eduzz / Green:</strong> Crie um produto digital e copie o link de checkout/página de vendas.</li>
            <li>No menu <strong>Funil Tiledesk & WhatsApp</strong> do Facilitlying, selecione a plataforma usada e cole o link padrão.</li>
            <li>A mensagem do Passo 3 da sequência do WhatsApp substituirá a tag <code className="text-emerald-300 bg-slate-800/50 px-1 py-0.5 rounded">{"{{sales_link}}"}</code> automaticamente pelo seu link de vendas.</li>
          </ul>
        </div>

        {/* SECTION 4: SOCIAL STRATEGY */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-3 shadow-lg">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-2">
            <Share2 className="w-4 h-4 text-sky-400" />
            <span>4. Estratégias de Geração de Leads nas Redes Sociais</span>
          </h2>
          <div className="space-y-2">
            <p><strong>Instagram:</strong> Rastreie hashtags populares do seu nicho (ex: #emagrecimento, #produtividade). O robô engaja com seguidores ativos oferecendo a amostra em PDF do seu eBook em troca do número do WhatsApp.</p>
            <p><strong>TikTok:</strong> Monitora vídeos e trends em alta do setor. Comentários atraentes incentivam os espectadores a clicarem no link da bio para resgatar o eBook gratuito.</p>
            <p><strong>Facebook:</strong> Monitora tópicos em grupos temáticos e faz captação ativa de leads interessados em resolver problemas do nicho.</p>
          </div>
        </div>

        {/* SECTION 5: TELEGRAM SALES BOT & CHECKOUT INTEGRATION */}
        <div className="bg-[#1e293b] border border-sky-500/30 rounded-2xl p-6 space-y-4 shadow-lg">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-2">
            <Send className="w-4 h-4 text-sky-400" />
            <span>5. Como Colocar o Bot do Telegram para Funcionar na Vida Real (Passo a Passo)</span>
          </h2>
          
          <div className="space-y-3 text-slate-300">
            <h3 className="font-bold text-sky-300 text-xs uppercase tracking-wider">Passo 1: Criar o Bot Oficial no Telegram (@BotFather)</h3>
            <ol className="list-decimal list-inside space-y-1 pl-2">
              <li>No Telegram, pesquise por <strong>@BotFather</strong> e inicie a conversa.</li>
              <li>Envie o comando <code className="bg-slate-800 text-sky-300 px-1 py-0.5 rounded">/newbot</code>.</li>
              <li>Escolha o nome exibido (ex: <em>Facilitlying Sales Bot</em>) e o username único terminado em "bot" (ex: <em>meu_ebook_vendas_bot</em>).</li>
              <li>O BotFather enviará um <strong>API Token</strong> no formato <code className="bg-slate-800 text-emerald-300 px-1 py-0.5 rounded">123456789:ABCdefGhIJKlmNoPQ...</code>. Copie este Token.</li>
            </ol>

            <h3 className="font-bold text-sky-300 text-xs uppercase tracking-wider pt-2">Passo 2: Configurar o Bot na Aba "Bot Telegram Conversão"</h3>
            <ol className="list-decimal list-inside space-y-1 pl-2">
              <li>No painel do aplicativo, vá até a aba <strong>Bot Telegram Conversão &gt; Credenciais & Checkouts</strong>.</li>
              <li>Cole o <strong>Bot Token</strong> e o <strong>Username do Bot</strong>.</li>
              <li>Insira seus links reais de checkout do <strong>Kiwify</strong>, <strong>Hotmart</strong> e <strong>Cakto</strong>.</li>
              <li>Na aba <strong>Perguntas de Qualificação</strong>, configure suas perguntas do funil e clique em <strong>Salvar Funil de Qualificação</strong>.</li>
            </ol>

            <h3 className="font-bold text-sky-300 text-xs uppercase tracking-wider pt-2">Passo 3: Conectar o Webhook Oficial do Telegram</h3>
            <p>
              Para que o Telegram envie as mensagens dos clientes em tempo real para o servidor, ative o Webhook oficial executando no navegador ou terminal:
            </p>
            <div className="p-3 rounded-xl bg-slate-900 font-mono text-sky-300 border border-slate-800 break-all text-[11px]">
              https://api.telegram.org/bot<span className="text-emerald-400">&lt;SEU_BOT_TOKEN&gt;</span>/setWebhook?url=<span className="text-amber-300">&lt;URL_DO_SEU_SERVIDOR&gt;</span>/api/telegram/webhook
            </div>
            <p className="text-[11px] text-slate-400">
              *(Dica: Você também pode clicar no botão <strong>"Testar Conexão do Bot"</strong> na aba do Telegram dentro do app para testar a comunicação).*
            </p>

            <h3 className="font-bold text-sky-300 text-xs uppercase tracking-wider pt-2">Passo 4: Integrar com Redes Sociais & WhatsApp</h3>
            <ul className="list-disc list-inside space-y-1.5 pl-2">
              <li><strong>Instagram / TikTok / Facebook:</strong> Na bio dos seus perfis e nas chamadas dos vídeos/posts, coloque o link direto do seu Bot no Telegram: <code className="text-sky-300 bg-slate-800 px-1.5 py-0.5 rounded">https://t.me/seu_bot_username</code>.</li>
              <li><strong>Mensagem Direta (Direct / ManyChat):</strong> Ao responder comentários com automação, envie o link do Bot do Telegram acompanhado do gatilho para baixar a Amostra do PDF Grátis.</li>
              <li><strong>WhatsApp / Tiledesk:</strong> Se preferir atendimento híbrido, altere a chave <em>"Modo de Operação"</em> para encaminhar leads qualificados do Telegram diretamente ao seu WhatsApp via Tiledesk.</li>
            </ul>
          </div>
        </div>

        {/* SECTION 6: LOCAL EXECUTION */}
        <div className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 space-y-3 shadow-lg">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-700 pb-2">
            <Terminal className="w-4 h-4 text-sky-400" />
            <span>5. Execução do Código-Fonte Localmente</span>
          </h2>
          <p>
            Siga os comandos abaixo no seu terminal para rodar o projeto localmente:
          </p>
          <div className="p-3 rounded-xl bg-slate-800/50 font-mono text-slate-200 border border-slate-700 space-y-1">
            <p className="text-slate-500"># 1. Instalar dependências</p>
            <p className="text-sky-300">npm install</p>
            <p className="text-slate-500 pt-2"># 2. Iniciar servidor em modo desenvolvimento (Porta 3000)</p>
            <p className="text-sky-300">npm run dev</p>
            <p className="text-slate-500 pt-2"># 3. Compilar projeto para produção</p>
            <p className="text-sky-300">npm run build</p>
          </div>
        </div>

      </div>

    </div>
  );
};
