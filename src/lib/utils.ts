import { format, parseISO } from 'date-fns';
import { pt } from 'date-fns/locale';

export function formatDate(date: string): string {
  return format(parseISO(date), 'dd/MM/yyyy', { locale: pt });
}

export function formatDateTime(date: string): string {
  return format(parseISO(date), "dd/MM/yyyy 'às' HH:mm", { locale: pt });
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-MZ', {
    style: 'currency',
    currency: 'MZN',
  }).format(value);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function spotsRemaining(capacity: number, registered: number): number {
  return Math.max(0, capacity - registered);
}

export function isFull(capacity: number, registered: number): boolean {
  return registered >= capacity;
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    confirmed: 'Confirmado',
    pending: 'Pendente',
    cancelled: 'Cancelado',
    checked_in: 'Check-in feito',
    paid: 'Pago',
    free: 'Gratuito',
    active: 'Ativo',
    unsubscribed: 'Cancelado',
    waiting: 'Em espera',
    notified: 'Notificado',
    registered: 'Inscrito',
    publicado: 'Publicado',
    rascunho: 'Rascunho',
  };
  return map[status] || status;
}

export function tierLabel(tier: string): string {
  const map: Record<string, string> = {
    platinum: 'Platina',
    gold: 'Ouro',
    silver: 'Prata',
    bronze: 'Bronze',
  };
  return map[tier] || tier;
}

export function expenseCategoryLabel(category: string): string {
  const map: Record<string, string> = {
    venue: 'Espaço',
    catering: 'Catering',
    marketing: 'Marketing',
    materials: 'Materiais',
    equipment: 'Equipamento',
    staff: 'Pessoal',
    other: 'Outro',
  };
  return map[category] || category;
}
