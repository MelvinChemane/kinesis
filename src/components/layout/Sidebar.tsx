'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Calendar,
  Plus,
  QrCode,
  Mail,
  FileText,
  Users,
  BarChart3,
  Settings,
  ChevronDown,
  X,
  DollarSign,
  Handshake,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

// Helper to get cookie value
function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();
  return undefined;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: ('admin' | 'manager')[];
  children?: { label: string; href: string }[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <LayoutDashboard size={20} />,
    roles: ['admin', 'manager'],
  },
  {
    label: 'Eventos',
    href: '/dashboard/eventos',
    icon: <Calendar size={20} />,
    roles: ['admin', 'manager'],
    children: [
      { label: 'Lista', href: '/dashboard/eventos' },
      { label: 'Criar', href: '/dashboard/eventos/novo' },
    ],
  },
  {
    label: 'Check-In',
    href: '/dashboard/check-in',
    icon: <QrCode size={20} />,
    roles: ['admin', 'manager'],
  },
  {
    label: 'Newsletter',
    href: '/dashboard/newsletter',
    icon: <Mail size={20} />,
    roles: ['admin', 'manager'],
  },
  {
    label: 'Blog',
    href: '/dashboard/blog',
    icon: <FileText size={20} />,
    roles: ['admin', 'manager'],
  },
  {
    label: 'Utilizadores',
    href: '/dashboard/utilizadores',
    icon: <Users size={20} />,
    roles: ['admin'],
  },
  {
    label: 'Finanças',
    href: '/dashboard/financas',
    icon: <DollarSign size={20} />,
    roles: ['admin', 'manager'],
    children: [
      { label: 'Patrocinadores', href: '/dashboard/financas/patrocinadores' },
      { label: 'Parceiros', href: '/dashboard/financas/parceiros' },
      { label: 'Transações', href: '/dashboard/financas/transacoes' },
    ],
  },
  {
    label: 'Análises',
    href: '/dashboard/analiticas',
    icon: <BarChart3 size={20} />,
    roles: ['admin'],
  },
  {
    label: 'Definições',
    href: '/dashboard/definicoes',
    icon: <Settings size={20} />,
    roles: ['admin'],
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [expandedItems, setExpandedItems] = useState<string[]>(['/dashboard/eventos']);
  const [mounted, setMounted] = useState(false);
  const [cookieRole, setCookieRole] = useState<string | undefined>(undefined);

  useEffect(() => {
    setMounted(true);
    setCookieRole(getCookie('role'));
  }, []);

  const toggleExpand = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href) ? prev.filter((h) => h !== href) : [...prev, href]
    );
  };

  // Use user.role from auth context, fallback to cookie (client-side only)
  const effectiveRole = user?.role || (mounted ? cookieRole : undefined);
  
  console.log('Sidebar debug - user?.role:', user?.role, 'cookieRole:', cookieRole, 'effectiveRole:', effectiveRole);

  const filteredItems = navItems.filter(
    (item) => effectiveRole && item.roles.includes(effectiveRole as 'admin' | 'manager')
  );

  // Prevent hydration mismatch - render nothing until mounted
  if (!mounted) return null;

  return (
    <>
      {/* Overlay on mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-64 bg-white border-r border-border z-50 flex flex-col transition-transform duration-300 lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-border">
          <Link href="/dashboard" className="text-2xl font-bold text-primary">
            Kinesis
          </Link>
          <button className="lg:hidden p-1" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <ul className="space-y-1">
            {filteredItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              const isExpanded = expandedItems.includes(item.href);

              return (
                <li key={item.href}>
                  {item.children ? (
                    <>
                      <button
                        onClick={() => toggleExpand(item.href)}
                        className={cn(
                          'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary-light text-primary'
                            : 'text-content-subtle hover:bg-surface-muted'
                        )}
                      >
                        {item.icon}
                        <span className="flex-1 text-left">{item.label}</span>
                        <ChevronDown
                          size={16}
                          className={cn(
                            'transition-transform',
                            isExpanded && 'rotate-180'
                          )}
                        />
                      </button>
                      {isExpanded && (
                        <ul className="ml-8 mt-1 space-y-1">
                          {item.children.map((child) => (
                            <li key={child.href}>
                              <Link
                                href={child.href}
                                onClick={onClose}
                                className={cn(
                                  'block px-3 py-2 rounded-xl text-sm transition-colors',
                                  pathname === child.href
                                    ? 'text-primary font-medium'
                                    : 'text-content-subtle hover:text-content'
                                )}
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary-light text-primary'
                          : 'text-content-subtle hover:bg-surface-muted'
                      )}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
