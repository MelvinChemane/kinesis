'use client';

import { useEffect, useState } from 'react';
import { User, Calendar, Shield, Edit, Camera } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { getInitials } from '@/lib/utils';

export default function ProfilePage() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">O Meu Perfil</h1>
          <p className="text-content-subtle mt-1">Visualize e gerencie os seus dados pessoais</p>
        </div>
        <Link href="/perfil/editar" className="btn-primary flex items-center gap-2">
          <Edit size={18} />
          Editar Perfil
        </Link>
      </div>

      {/* Profile Header Card */}
      <div className="card">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-primary text-white flex items-center justify-center text-3xl font-bold">
              {user?.name ? getInitials(user.name) : '?'}
            </div>
            <button className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow-md border border-border hover:bg-surface-muted transition-colors">
              <Camera size={16} className="text-content-subtle" />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-content">{user?.name || 'Utilizador'}</h2>
            <p className="text-content-subtle">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="badge badge-primary capitalize">{user?.role || 'user'}</span>
              {user?.is_active && <span className="badge badge-success">Ativo</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Info */}
        <div className="card">
          <h3 className="text-lg font-semibold text-content mb-4 flex items-center gap-2">
            <User size={20} className="text-primary" />
            Informações Pessoais
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-content-subtle">Nome Completo</span>
              <span className="font-medium text-content">{user?.name || '-'}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-content-subtle">Email</span>
              <span className="font-medium text-content">{user?.email || '-'}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-content-subtle">Telefone</span>
              <span className="font-medium text-content">{user?.phone || 'Não definido'}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-content-subtle">Função</span>
              <span className="badge badge-primary capitalize">{user?.role || 'user'}</span>
            </div>
          </div>
        </div>

        {/* Account Info */}
        <div className="card">
          <h3 className="text-lg font-semibold text-content mb-4 flex items-center gap-2">
            <Shield size={20} className="text-primary" />
            Informações da Conta
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-content-subtle">ID da Conta</span>
              <span className="font-mono text-sm text-content">{user?.id || '-'}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-content-subtle">Estado</span>
              <span className={`badge ${user?.is_active ? 'badge-success' : 'badge-secondary'}`}>
                {user?.is_active ? 'Ativo' : 'Inativo'}
              </span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <span className="text-content-subtle">Data de Registo</span>
              <span className="text-content">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString('pt-PT') : '-'}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-content-subtle">Último Acesso</span>
              <span className="text-content">Hoje</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-content mb-4">Ações Rápidas</h3>
        <div className="flex flex-wrap gap-3">
          <Link href="/perfil/editar" className="btn-outline flex items-center gap-2">
            <Edit size={18} />
            Editar Dados
          </Link>
          <Link href="/minhas-inscricoes" className="btn-outline flex items-center gap-2">
            <Calendar size={18} />
            Minhas Inscrições
          </Link>
        </div>
      </div>
    </div>
  );
}
