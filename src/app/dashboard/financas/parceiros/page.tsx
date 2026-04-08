'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Handshake, Mail, Phone, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { partners } from '@/lib/api';
import type { Partner } from '@/types';

const categoryLabels: Record<string, string> = {
  technology: 'Tecnologia',
  media: 'Media',
  education: 'Educação',
  financial: 'Financeiro',
  venue: 'Espaço',
  catering: 'Catering',
  other: 'Outro',
};

const categoryColors: Record<string, string> = {
  technology: 'bg-purple-100 text-purple-800',
  media: 'bg-blue-100 text-blue-800',
  education: 'bg-green-100 text-green-800',
  financial: 'bg-yellow-100 text-yellow-800',
  venue: 'bg-indigo-100 text-indigo-800',
  catering: 'bg-orange-100 text-orange-800',
  other: 'bg-gray-100 text-gray-800',
};

export default function PartnersPage() {
  const [partnersList, setPartnersList] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        setLoading(true);
        const response = await partners.list();
        const partnersData = response.data || response;
        setPartnersList(Array.isArray(partnersData) ? partnersData : []);
      } catch (error) {
        console.error('Error fetching partners:', error);
        toast.error('Erro ao carregar parceiros');
      } finally {
        setLoading(false);
      }
    };

    fetchPartners();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await partners.delete(id);
      setPartnersList(partnersList.filter(p => p.id !== id));
      toast.success('Parceiro removido com sucesso!');
    } catch (error) {
      console.error('Error deleting partner:', error);
      toast.error('Erro ao remover parceiro');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-content">Parceiros</h1>
            <p className="text-content-subtle mt-1">Gerencie os parceiros da plataforma</p>
          </div>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Parceiros</h1>
          <p className="text-content-subtle mt-1">Gerencie os parceiros da plataforma</p>
        </div>
        <Link href="/dashboard/financas/parceiros/novo" className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Novo Parceiro
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-light rounded-lg">
              <Handshake className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Total Parceiros</p>
              <p className="text-2xl font-bold text-content">{partnersList.length}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-success-light rounded-lg">
              <Handshake className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Ativos</p>
              <p className="text-2xl font-bold text-content">{partnersList.filter(p => p.is_active).length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-content">Nome</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Tipo</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Contacto</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Email</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Ações</th>
              </tr>
            </thead>
            <tbody>
              {partnersList.map((partner) => (
                <tr key={partner.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4 font-medium text-content">{partner.name}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryColors[partner.category] || categoryColors.other}`}>
                      {categoryLabels[partner.category] || partner.category}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 text-content-subtle">
                      <Phone size={14} />
                      {partner.contact_name}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <a href={`mailto:${partner.contact_email}`} className="flex items-center gap-2 text-primary hover:underline">
                      <Mail size={14} />
                      {partner.contact_email}
                    </a>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/dashboard/financas/parceiros/${partner.id}/editar`}
                        className="p-2 text-content-subtle hover:text-primary transition-colors"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(partner.id)}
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
