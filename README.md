# FACILITLYING (facilitando) 🚀
**Plataforma de Automação de Marketing com IA, Criação de eBooks e Conversão de Leads no WhatsApp**

O **Facilitlying** é um sistema completo, open-source e auto-hospedado de automação de marketing e vendas. Ele cria eBooks altamente persuasivos com IA (Google Gemini), atrai e qualifica leads em redes sociais (Instagram, TikTok e Facebook), e integra-se via Webhooks com o **Tiledesk** para conversão final automatizada no WhatsApp com envio de links de vendas (Kiwify, Hotmart, Monetizze, Eduzz, Green).

---

## 🛠️ Tecnologias Utilizadas

- **Backend**: Node.js + Express (TypeScript)
- **Frontend**: React + Vite + Tailwind CSS
- **Inteligência Artificial**: Google Gemini API via SDK oficial `@google/genai` (`gemini-3.6-flash`)
- **PDF Engine**: `jspdf` para compilação automática e estilização profissional de eBooks
- **Banco de Dados**: Armazenamento local persistente JSON (`./data/db.json`) sem custos externos
- **Integração de Mensageria**: Webhooks bidirecionais com Tiledesk e WhatsApp API
- **Ícones**: `lucide-react`

---

## 📂 Estrutura Completa de Pastas

```
/
├── data/
│   └── db.json                    # Banco de dados local com persistência de eBooks e leads
├── src/
│   ├── components/
│   │   ├── AuthModal.tsx          # Modal de login/cadastro de usuários
│   │   ├── DashboardView.tsx      # Dashboard geral com métricas, gráficos e eBooks recentes
│   │   ├── DocsView.tsx           # Guia interativo e documentação em português
│   │   ├── EbookCreatorView.tsx   # Questionário e gerador de eBooks com IA
│   │   ├── Header.tsx             # Cabeçalho com branding FACILITLYING e status
│   │   ├── LeadsManagerView.tsx   # Tabela CRM e gerenciador de leads (Quentes/Mornos/Frios)
│   │   ├── SettingsView.tsx       # Status de chaves e banco de dados
│   │   ├── Sidebar.tsx            # Menu de navegação lateral
│   │   ├── SocialAutomationView.tsx # Módulo de automação do Instagram, TikTok e Facebook
│   │   └── TiledeskFunnelView.tsx # Webhooks Tiledesk, Kiwify/Hotmart e mensagens de WhatsApp
│   ├── services/
│   │   └── api.ts                 # Cliente HTTP para integração Frontend/Backend
│   ├── utils/
│   │   └── pdfGenerator.ts        # Gerador de PDF estilizado com capa, sumário e paginação
│   ├── App.tsx                    # Componente principal React
│   ├── index.css                  # Estilos globais com Tailwind CSS
│   ├── main.tsx                   # Ponto de entrada do React
│   └── types.ts                   # Interfaces e tipos TypeScript do sistema
├── .env.example                   # Exemplo de variáveis de ambiente
├── metadata.json                  # Metadados da aplicação AI Studio
├── package.json                   # Dependências e scripts de execução
├── server.ts                      # Servidor Express full-stack com rotas da API e Vite
├── tsconfig.json                  # Configuração do compilador TypeScript
└── vite.config.ts                 # Configuração do Vite
```

---

## ⚡ Instruções de Instalação e Execução Local

### 1. Clonar ou Baixar o Repositório
```bash
git clone https://github.com/seu-usuario/facilitlying.git
cd facilitlying
```

### 2. Instalar as Dependências
```bash
npm install
```

### 3. Configurar Variáveis de Ambiente
Crie ou edite o arquivo `.env` na raiz do projeto:
```env
GEMINI_API_KEY="SUA_CHAVE_GEMINI_AQUI"
PORT=3000
```

### 4. Executar em Modo de Desenvolvimento
```bash
npm run dev
```
O servidor estará rodando em `http://localhost:3000`.

### 5. Compilar para Produção
```bash
npm run build
npm start
```

---

## ⚙️ Configurações das Integrações

### 1. Chave da API Gemini (Google AI Studio)
1. Obtenha uma chave de API gratuita no [Google AI Studio](https://aistudio.google.com/).
2. Defina a variável `GEMINI_API_KEY` nas configurações de ambiente ou arquivo `.env`.
3. O servidor utilizará o modelo de ponta `gemini-3.6-flash` para criar o conteúdo completo dos eBooks em português.

### 2. Webhook do Tiledesk
1. Crie uma conta gratuita em [Tiledesk.com](https://tiledesk.com).
2. Conecte seu número do WhatsApp nas integrações do Tiledesk.
3. No painel do **Facilitlying**, acesse a aba **Funil Tiledesk & WhatsApp**, insira seu **ID do Projeto** e a **URL do Webhook**.
4. Teste a conexão clicando em **Testar Conexão Webhook**.

### 3. Plataformas de Vendas (Kiwify, Hotmart, Monetizze, Eduzz, Green)
1. Cadastre seu produto/eBook na sua plataforma de checkout preferida.
2. Copie o link do checkout ou página de vendas.
3. Insira o link no campo **Link Padrão da Oferta** no painel do Facilitlying.
4. As mensagens do WhatsApp substituirão a tag `{{sales_link}}` automaticamente pelo seu link de checkout.

---

## 🤖 Estratégia de Atração e Qualificação de Leads

Os robôs do Facilitlying monitoram e engajam em três grandes canais:

1. **Instagram**: Monitora hashtags do nicho (ex: `#altaperformance`, `#nutricao`) e responde a comentários com chamadas para o WhatsApp.
2. **TikTok**: Interage com vídeos populares e impulsiona tráfego para a oferta.
3. **Facebook**: Participa de grupos do seu nicho oferecendo eBooks em PDF em troca do número de contato.

 Os leads são qualificados automaticamente:
- **🔥 Quentes**: Pediram o eBook ou link de compra diretamente.
- **💧 Mornos**: Fizeram perguntas ou comentários genéricos.
- **❄️ Frios**: Perfis recém-conectados via hashtag ou seguidor.

---

## 📝 Licença

Este projeto é open-source. Desenvolvido para transformar automação de marketing com inteligência artificial em um processo simples, elegante e rentável.
