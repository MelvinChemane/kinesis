'use client';

import { Menu, LogOut, User, ClipboardList } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getInitials } from '@/lib/utils';

interface DashboardTopbarProps {
  onMenuClick: () => void;
}

export function DashboardTopbar({ onMenuClick }: DashboardTopbarProps) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const roleLabel: Record<string, string> = {
    admin: 'Administrador',
    manager: 'Gestor',
    user: 'Utilizador',
  };

  return (
    <header className="h-16 bg-white border-b border-border flex items-center justify-between px-4 lg:px-6">
      <button className="lg:hidden p-2 -ml-2" onClick={onMenuClick}>
        <Menu size={24} />
      </button>
      <div className="lg:ml-0" />

      {/* User menu */}
      <div className="relative" ref={menuRef}>
        <button
          className="flex items-center gap-3 hover:bg-surface-muted rounded-xl px-3 py-2 transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium">
            {user ? getInitials(user.name) : '?'}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-medium text-content">{user?.name}</p>
            <p className="text-xs text-content-subtle">
              {user ? roleLabel[user.role] : ''}
            </p>
          </div>
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-border py-2 z-50">
            <Link
              href="/perfil"
              className="flex items-center gap-2 px-4 py-2 text-sm text-content-subtle hover:bg-surface-muted transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              <User size={16} />
              O Meu Perfil
            </Link>
            <Link
              href="/minhas-inscricoes"
              className="flex items-center gap-2 px-4 py-2 text-sm text-content-subtle hover:bg-surface-muted transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              <ClipboardList size={16} />
              As Minhas Inscrições
            </Link>
            <hr className="my-2 border-border" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={16} />
              Terminar Sessão
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
