# 📚 Catálogo de Componentes - Kinesis

## Componentes de Layout

### 1. Sidebar
**Local:** `src/components/layout/Sidebar.tsx`

**Descrição:** Sidebar de navegação para o dashboard, colapsável em mobile.

**Props:**
```typescript
interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}
```

**Features:**
- Navegação agrupada por secções
- Submenus expansíveis
- Ícones Lucide React
- Indicador de página ativa
- Overlay em mobile
- Responsivo (lg:translate-x-0)

---

### 2. DashboardTopbar
**Local:** `src/components/layout/DashboardTopbar.tsx`

**Descrição:** Topbar do dashboard com menu do utilizador.

**Props:**
```typescript
interface DashboardTopbarProps {
  onMenuClick: () => void;
}
```

**Features:**
- Botão menu mobile
- Avatar do utilizador
- Role badge
- Dropdown menu:
  - O Meu Perfil
  - As Minhas Inscrições
  - Terminar Sessão

---

### 3. PublicNavbar
**Local:** `src/components/layout/PublicNavbar.tsx`

**Descrição:** Navbar para páginas públicas.

**Features:**
- Logo "Kinesis"
- Links: Eventos, Blog
- Botões Login/Registar
- Menu mobile hamburger
- Estado autenticado/não autenticado

---

### 4. PublicFooter
**Local:** `src/components/layout/PublicFooter.tsx`

**Descrição:** Footer para páginas públicas.

**Features:**
- 4 colunas:
  - Sobre Kinesis
  - Links Plataforma
  - Links Conta
  - Contacto
- Copyright
- Responsivo

---

### 5. PoweredByWebWorkX
**Local:** `src/components/layout/PoweredByWebWorkX.tsx`

**Descrição:** Footer fixo obrigatório em TODAS as páginas.

**Features:**
- Fixo no bottom
- Background branco
- Borda superior
- Texto centralizado "Powered by WebWorkX"
- z-index 50

**Uso:**
```tsx
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';

// Em todas as páginas
<PoweredByWebWorkX />
```

---

## Componentes UI

### 1. Badge
**Local:** `src/components/ui/Badge.tsx`

**Descrição:** Etiquetas coloridas de status.

**Props:**
```typescript
interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}
```

**Uso:**
```tsx
<Badge variant="success">Confirmado</Badge>
<Badge variant="danger">Esgotado</Badge>
<Badge variant="info">Tecnologia</Badge>
```

---

### 2. Breadcrumb
**Local:** `src/components/ui/Breadcrumb.tsx`

**Descrição:** Navegação hierárquica.

**Props:**
```typescript
interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}
```

**Uso:**
```tsx
<Breadcrumb items={[
  { label: 'Início', href: '/' },
  { label: 'Eventos', href: '/eventos' },
  { label: 'Detalhes' }
]} />
```

---

### 3. ConfirmDialog
**Local:** `src/components/ui/ConfirmDialog.tsx`

**Descrição:**Diálogo de confirmação para ações destrutivas.

**Props:**
```typescript
interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
}
```

**Uso:**
```tsx
<ConfirmDialog
  isOpen={showDeleteDialog}
  onClose={() => setShowDeleteDialog(false)}
  onConfirm={handleDelete}
  title="Eliminar Evento"
  message="Tem a certeza que deseja eliminar?"
  confirmText="Eliminar"
  variant="danger"
/>
```

---

### 4. DataTable
**Local:** `src/components/ui/DataTable.tsx`

**Descrição:** Tabela avançada com TanStack Table.

**Props:**
```typescript
interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  pageSize?: number;
  emptyMessage?: string;
}
```

**Features:**
- Sorting
- Pagination
- Filtering
- Rows selecionáveis
- Header com ícone sort

**Uso:**
```tsx
const columns: ColumnDef<MyType>[] = [
  { accessorKey: 'name', header: 'Nome' },
  { accessorKey: 'email', header: 'Email' },
];

<DataTable columns={columns} data={data} />
```

---

### 5. EventCard
**Local:** `src/components/ui/EventCard.tsx`

**Descrição:** Card de evento para listagens.

**Props:**
```typescript
interface EventCardProps {
  event: Event;
  variant?: 'grid' | 'list';
}
```

**Features:**
- Grid ou List layout
- Badge de disponibilidade
- Categoria
- Data, local, capacidade
- Preço
- CTA button

**Uso:**
```tsx
<EventCard event={event} variant="grid" />
```

---

### 6. Modal
**Local:** `src/components/ui/Modal.tsx`

**Descrição:**Dialog modal acessível.

**Props:**
```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}
```

**Features:**
- Overlay escuro
- Tamanho configurável
- Header com título e close button
- Scroll no conteúdo
- Fecha ao clicar outside

**Uso:**
```tsx
<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title="Título"
  size="lg"
>
  <div>Conteúdo...</div>
</Modal>
```

---

### 7. QRCodeDisplay
**Local:** `src/components/ui/QRCodeDisplay.tsx`

**Descrição:** Exibição de QR code para bilhetes.

**Props:**
```typescript
interface QRCodeDisplayProps {
  value: string;
  size?: number;
  className?: string;
}
```

**Features:**
- qrcode.react
- High error correction
- Margem incluída
- Fundo branco
- Sombra suave

**Uso:**
```tsx
<QRCodeDisplay value="REG-123-QRCODE" size={200} />
```

---

### 8. StatsCard
**Local:** `src/components/ui/StatsCard.tsx`

**Descrição:** Card de estatísticas para dashboards.

**Props:**
```typescript
interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
   value: number;
   label: string;
  };
  className?: string;
}
```

**Features:**
- Título, valor, ícone
- Trend indicator (verde/vermelho)
- Design clean

**Uso:**
```tsx
<StatsCard
  title="Total Eventos"
  value={12}
  icon={<Calendar size={24} />}
  trend={{ value: 12, label: 'vs mês anterior' }}
/>
```

---

### 9. Stepper
**Local:** `src/components/ui/Stepper.tsx`

**Descrição:** Indicador de progresso para formulários multi-step.

**Props:**
```typescript
interface StepperProps {
  steps: string[];
  currentStep: number;
}
```

**Features:**
- Steps conectados
- Step atual destacado
- Checkmark nos completos
- Responsivo

**Uso:**
```tsx
<Stepper
  steps={['Dados', 'Campos', 'Questionário', 'Confirmação']}
  currentStep={2}
/>
```

---

## Hooks & Contexts

### useAuth
**Local:** `src/contexts/AuthContext.tsx`

**Descrição:** Hook para aceder ao estado de autenticação.

**Retorna:**
```typescript
{
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email, password) => Promise<void>;
 register: (name, email, password) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
}
```

**Uso:**
```tsx
const { user, isAuthenticated, login, logout } = useAuth();

if (user?.role === 'admin') { ... }
```

---

## Utils

### formatCurrency
**Local:** `src/lib/utils.ts`

```typescript
formatCurrency(value: number): string
// € 1.234,56
```

### formatDate
**Local:** `src/lib/utils.ts`

```typescript
formatDate(date: string): string
// 15/03/2026
```

### formatDateTime
**Local:** `src/lib/utils.ts`

```typescript
formatDateTime(date: string): string
// 15/03/2026 às 14:30
```

### slugify
**Local:** `src/lib/utils.ts`

```typescript
slugify(text: string): string
// "Conferência Tech" -> "conferencia-tech"
```

### spotsRemaining
**Local:** `src/lib/utils.ts`

```typescript
spotsRemaining(capacity: number, registered: number): number
```

---

## Tipos Principais

### Event
```typescript
interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  date_start: string;
  date_end: string;
  location: string;
  capacity: number;
 registered_count: number;
  price: number;
  category: string;
  image_url?: string;
  is_active: boolean;
}
```

### Registration
```typescript
interface Registration {
  id: string;
  event_id: string;
  user_id?: string;
  name: string;
  email: string;
  phone: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  check_in_status: 'checked_in' | 'pending';
  payment_status: 'paid' | 'pending' | 'free';
  qr_code: string;
}
```

### User
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'manager' | 'user';
  avatar?: string;
  created_at: string;
  is_active: boolean;
}
```

---

## Classes CSS Personalizadas

### Buttons
```css
.btn-primary {
  bg-primary text-white px-4 py-2 rounded-xl
  hover:bg-blue-800 transition-colors
}

.btn-outline {
  border border-primary text-primary px-4 py-2 rounded-xl
  hover:bg-primary-light transition-colors
}

.btn-ghost {
  text-content-subtle px-4 py-2 rounded-xl
  hover:bg-surface-muted transition-colors
}

.btn-danger {
  bg-red-600 text-white px-4 py-2 rounded-xl
  hover:bg-red-700 transition-colors
}
```

### Cards & Inputs
```css
.card {
  bg-white rounded-xl shadow-sm border border-border p-6
}

.input-field {
  w-full px-4 py-2.5 rounded-xl border border-border
  focus:ring-2 focus:ring-primary/20 focus:border-primary
}

.label {
  block text-sm font-medium text-content mb-1.5
}

.error-text {
  text-sm text-red-600 mt-1
}
```

---

## Padrões de Uso

### Página Completa
```tsx
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

export default function MyPage() {
 return (
    <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
      <PublicNavbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        <Breadcrumb items={[{ label: 'Página' }]} />
        
        <div className="mt-6">
          <h1 className="text-2xl font-bold text-content">Título</h1>
          <p className="text-content-subtle mt-1">Descrição</p>
          
          <div className="card mt-6">
            {/* Conteúdo */}
          </div>
        </div>
      </main>
      
      <PoweredByWebWorkX />
    </div>
  );
}
```

### Dashboard Page
```tsx
export default function DashboardPage() {
 return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-content">Dashboard</h1>
        <p className="text-content-subtle mt-1">Descrição</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard ... />
      </div>
      
      <DataTable ... />
    </div>
  );
}
```

---

**Catálogo completo de todos os componentes da aplicação Kinesis.**
