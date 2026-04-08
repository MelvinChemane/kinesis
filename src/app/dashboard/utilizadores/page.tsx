'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, User, Loader2, Users } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { users } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { User as UserType } from '@/types';

export default function UsersPage() {
  const [userList, setUserList] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch users on mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await users.list();
        const usersData = response.data || response;
        setUserList(Array.isArray(usersData) ? usersData : []);
      } catch (error) {
        console.error('Error fetching users:', error);
        toast.error('Erro ao carregar utilizadores');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await users.deactivate(id);
      setUserList(userList.map(u => u.id === id ? { ...u, is_active: false } : u));
      toast.success('Utilizador desativado com sucesso!');
    } catch (error) {
      console.error('Error deactivating user:', error);
      toast.error('Erro ao desativar utilizador');
    }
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-content">Utilizadores</h1>
            <p className="text-content-subtle mt-1">Gerencie os utilizadores da plataforma</p>
          </div>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar utilizadores...</span>
        </div>
      </div>
    );
  }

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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-light rounded-lg">
              <Users className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Total Utilizadores</p>
              <p className="text-2xl font-bold text-content">{userList.length}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-success-light rounded-lg">
              <User className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Ativos</p>
              <p className="text-2xl font-bold text-success">
                {userList.filter(u => u.is_active).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        {userList.length === 0 ? (
          <div className="text-center py-12">
            <Users size={48} className="mx-auto text-content-subtle mb-4" />
            <p className="text-content-subtle">Nenhum utilizador encontrado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-content">Nome</th>
                  <th className="text-left py-3 px-4 font-semibold text-content">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-content">Função</th>
                  <th className="text-left py-3 px-4 font-semibold text-content">Estado</th>
                  <th className="text-left py-3 px-4 font-semibold text-content">Registo</th>
                  <th className="text-right py-3 px-4 font-semibold text-content">Ações</th>
                </tr>
              </thead>
              <tbody>
                {userList.map((user) => (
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
                    <td className="py-3 px-4 text-content-subtle">
                      {formatDate(user.created_at)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/dashboard/utilizadores/${user.id}/editar`}
                          className="p-2 text-content-subtle hover:text-primary transition-colors"
                        >
                          <Edit size={18} />
                        </Link>
                        {user.is_active && (
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="p-2 text-content-subtle hover:text-red-600 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
