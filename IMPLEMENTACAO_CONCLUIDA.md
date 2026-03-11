# Kinesis - Event Management Platform

Plataforma completa de gestão de eventos construída com Next.js 14, TypeScript e Tailwind CSS.

## ✅ Funcionalidades Implementadas

### 🎨 Design System
- Cores da marca (Primary Blue, Light Blue, White, Greys)
- Tipografia Inter
- Componentes com cantos arredondados (rounded-xl)
- Sombras subtis (shadow-sm)
- Transições suaves
- **Powered by WebWorkX** footer fixo em todas as páginas

### 🔐 Autenticação & RBAC
- Login e Registo
- JWT em cookies httpOnly
- Middleware com proteção de rotas
- 3 níveis de acesso: admin, manager, user
- Context API para estado de autenticação

### 📄 Páginas Públicas
- **Homepage** - Hero, eventos em destaque, newsletter, blog
- **Lista de Eventos** - Grid/list view, filtros, pesquisa
- **Detalhes do Evento** - Informações completas, sponsors
- **Inscrição no Evento** - Formulário multi-step (4 passos)
- **Login/Registo** - Validação completa

### 🎯 Dashboard (Admin/Manager)
- **Dashboard Home** - Stats cards, gráficos de inscrições e receita
- **Gestão de Eventos** - Tabela com CRUD completo
- **Check-In** - Leitor QR Code + busca manual
- **Inscrições** - Lista por evento
- **Financeiro** - Sponsors, despesas, receitas
- **Questionários** - Criar e responder
- **Newsletter** - Subscritores
- **Blog** - Gestão de posts
- **Utilizadores** (Admin) - Gestão de usuários
- **Definições** (Admin) - Configurações do site
- **Análises** (Admin) - Analytics completos

### 👤 Área do Utilizador
- **Perfil** - Editar dados pessoais
- **Minhas Inscrições** - Histórico de inscrições
- **Questionários** - Responder questionários pós-evento

### 🧩 Componentes UI Reutilizáveis
- `EventCard` - Card de evento
- `StatsCard` - Card de estatísticas
- `DataTable` - Tabela com TanStack Table
- `Modal` - Dialog acessível
- `ConfirmDialog` - Confirmação de ações
- `Badge` - Etiquetas de status
- `Stepper` - Progresso multi-step
- `QRCodeDisplay` - Exibição de QR code
- `Breadcrumb` - Navegação hierárquica

### 📊 Gráficos (Recharts)
- Linha: Tendência de inscrições
- Barras: Receita por evento
- Pizza: Despesas por categoria (financeiro)

### 📱 Responsividade
- Mobile-first approach
- Sidebar colapsável no mobile
- Check-in otimizado para telemóvel
- Menus responsivos

### 🌐 Internacionalização (PT-PT)
- Todas as labels em Português Europeu
- Formato de data: dd/MM/yyyy
- Moeda: € (Euros)
- Mensagens de erro em PT

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── dashboard/          # Rotas protegidas (admin/manager)
│   ├── eventos/            # Páginas públicas de eventos
│   ├── login/              # Autenticação
│   ├── perfil/             # Área do utilizador
│   └── page.tsx            # Homepage
├── components/
│   ├── layout/             # Layout components
│   │   ├── Sidebar.tsx
│   │   ├── DashboardTopbar.tsx
│   │   ├── PublicNavbar.tsx
│   │   └── PoweredByWebWorkX.tsx
│   └── ui/                 # UI components reutilizáveis
├── contexts/
│   ├── AuthContext.tsx     # Estado de autenticação
│   └── QueryProvider.tsx   # TanStack Query
├── lib/
│   ├── api.ts              # Cliente API tipado
│   ├── mock-data.ts        # Dados mockados
│   └── utils.ts            # Funções utilitárias
└── types/
    └── index.ts            # Tipos TypeScript
```

## 🚀 Como Executar

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build de produção
npm run build

# Start production server
npm start
```

## 🔌 API Backend

A aplicação consome uma API REST em `http://localhost:3001/api`.

Endpoints principais:
- `/api/auth/*` - Autenticação
- `/api/events/*` - Eventos
- `/api/admin/*` - Admin operations
- `/api/user/*` - User operations
- `/api/checkin/*` - Check-in
- `/api/financial/*` - Financeiro
- `/api/questionnaires/*` - Questionários
- `/api/newsletter/*` - Newsletter
- `/api/blog/*` - Blog

## 📝 Próximos Passos

1. **Implementar formulários completos** nas páginas de criação/edição
2. **Conectar à API real** removendo os mocks
3. **Upload de imagens** para eventos e blog
4. **Rich text editor** para descrições de blog
5. **Export CSV** para tabelas de inscrições
6. **Email templates** para confirmações
7. **Testes unitários** com Jest/React Testing Library
8. **E2E tests** com Cypress ou Playwright

## 🛠️ Tecnologias

- **Framework:** Next.js 14 (App Router)
- **Linguagem:** TypeScript
- **Estilização:** Tailwind CSS
- **Estado:** React Context + useReducer
- **Server State:** TanStack Query
- **Formulários:** React Hook Form + Zod
- **Notificações:** Sonner
- **Tabelas:** TanStack Table
- **Gráficos:** Recharts
- **QR Code:** @yudiel/react-qr-scanner
- **Ícones:** Lucide React

## 👥 Equipa

Desenvolvido por **WebWorkX** - Powered by WebWorkX

---

© 2026 Kinesis. Todos os direitos reservados.
