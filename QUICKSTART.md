# Kinesis - Guia de Início Rápido

## 🚀 Executar a Aplicação

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Criar arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_APP_NAME=Kinesis
```

### 3. Rodar em Desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em: **http://localhost:3000**

---

## 📱 Navegação

### Público Geral
- **Homepage:** http://localhost:3000
- **Eventos:** http://localhost:3000/eventos
- **Login:** http://localhost:3000/login
- **Registo:** http://localhost:3000/registar

### Dashboard (Admin/Manager)
- **Dashboard:** http://localhost:3000/dashboard
- **Eventos:** http://localhost:3000/dashboard/eventos
- **Check-in:** http://localhost:3000/dashboard/check-in/[eventId]

### Área do Utilizador
- **Perfil:** http://localhost:3000/perfil
- **Minhas Inscrições:** http://localhost:3000/minhas-inscricoes

---

## 🔑 Credenciais de Teste (Mock)

O sistema usa dados mockados para desenvolvimento. Qualquer email/password funciona no modo atual.

---

## 🎨 Features Principais

✅ Design system completo com cores da marca
✅ Autenticação com JWT e RBAC
✅ Páginas públicas responsivas
✅ Dashboard administrativo
✅ Check-in com QR Code
✅ Gráficos e analytics
✅ Formulários multi-step
✅ Notificações toast
✅ Componentes reutilizáveis
✅ Totalmente em Português Europeu

---

## 🛠️ Comandos Úteis

```bash
# Build de produção
npm run build

# Start production server
npm start

# Lint
npm run lint
```

---

## 📝 Estrutura de Pastas

```
kinesis/
├── src/
│   ├── app/              # Rotas e páginas
│   ├── components/       # Componentes React
│   ├── contexts/         # Context API
│   ├── lib/              # Utilitários e API
│   └── types/            # Tipos TypeScript
├── public/               # Assets estáticos
├── .env.local            # Variáveis de ambiente
└── package.json          # Dependências
```

---

## 🔗 Links Importantes

- [Documentação Next.js](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [React Hook Form](https://react-hook-form.com/docs)
- [TanStack Query](https://tanstack.com/query/latest/docs/react/overview)
- [Recharts](https://recharts.org/en-US/)

---

**Desenvolvido por WebWorkX**
