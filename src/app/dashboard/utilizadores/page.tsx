'use client';

import { useState } from 'react';
import { Users, Plus, Edit, Trash2, User } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface AppUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'user';
  is_active: boolean;
  created_at: string;
}

const mockUsers: AppUser[] = [
  {
    id: '1',
    name: 'Admin Principal',
    email: 'admin@kinesis.pt',
    role: 'admin',
    is_active: true,
    created_at: '2025-12-01T10:00:00Z',
  },
  {
    id: '2',
    name: 'Gestor de Eventos',
    email: 'gestor@kinesis.pt',
    role: 'manager',
    is_active: true,
    created_at: '2026-01-10T14:30:00Z',
  },
];

export default function UsersPage() {
  const [users, setUsers] = useState<AppUser[]>(mockUsers);

  const handleDelete = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
    toast.success('Utilizador eliminado com sucesso!');
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <span className="badge badge-error">Admin</span>;
      case 'manager':
        return <span className="badge badge-warning">Gestor</span>;
      default:
        return <span className="badge badge-secondary">Utilizador</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Utilizadores</h1>
          <p className="text-content-subtle mt-1">Gerencie os utilizadores da plataforma</p>
        </div>
        <Link href="/dashboard/utilizadores/novo" className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Novo Utilizador
        </Link>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-content">Nome</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Função</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Estado</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center">
                        <User size={16} className="text-primary" />
                      </div>
                      <span className="font-medium text-content">{user.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-content-subtle">{user.email}</td>
                  <td className="py-3 px-4">{getRoleBadge(user.role)}</td>
                  <td className="py-3 px-4">
                    <span className={`badge ${user.is_active ? 'badge-success' : 'badge-secondary'}`}>
                      {user.is_active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/dashboard/utilizadores/${user.id}/editar`}
                        className="p-2 text-content-subtle hover:text-primary transition-colors"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="p-2 text-content-subtle hover:text-error transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
