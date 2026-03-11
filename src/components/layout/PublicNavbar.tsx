'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold text-primary">
            Kinesis
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/eventos" className="text-content-subtle hover:text-content transition-colors">
              Eventos
            </Link>
            <Link href="/blog" className="text-content-subtle hover:text-content transition-colors">
              Blog
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {user?.role === 'user' ? (
                  <Link href="/perfil" className="btn-primary text-sm">
                    O Meu Perfil
                  </Link>
                ) : (
                  <Link href="/dashboard" className="btn-primary text-sm">
                    Dashboard
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="btn-primary text-sm">
                  Iniciar Sessão
                </Link>
                <Link href="/registar" className="btn-outline text-sm">
                  Registar
                </Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link href="/eventos" className="block px-3 py-2 text-content-subtle hover:bg-surface-muted rounded-xl" onClick={() => setMobileOpen(false)}>
              Eventos
            </Link>
            <Link href="/blog" className="block px-3 py-2 text-content-subtle hover:bg-surface-muted rounded-xl" onClick={() => setMobileOpen(false)}>
              Blog
            </Link>
            {isAuthenticated ? (
              user?.role === 'user' ? (
                <Link href="/perfil" className="block px-3 py-2 btn-primary text-center" onClick={() => setMobileOpen(false)}>
                  O Meu Perfil
                </Link>
              ) : (
                <Link href="/dashboard" className="block px-3 py-2 btn-primary text-center" onClick={() => setMobileOpen(false)}>
                  Dashboard
                </Link>
              )
            ) : (
              <>
                <Link href="/login" className="block px-3 py-2 btn-primary text-center" onClick={() => setMobileOpen(false)}>
                  Iniciar Sessão
                </Link>
                <Link href="/registar" className="block px-3 py-2 btn-outline text-center" onClick={() => setMobileOpen(false)}>
                  Registar
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
