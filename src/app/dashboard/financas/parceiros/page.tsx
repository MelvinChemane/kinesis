'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, Handshake, Mail, Phone } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Partner {
  id: string;
  name: string;
  type: 'media' | 'venue' | 'catering' | 'technology' | 'other';
  contactName: string;
  email: string;
  phone: string;
  active: boolean;
}

const mockPartners: Partner[] = [
  {
    id: '1',
    name: 'Rádio Moçambique',
    type: 'media',
    contactName: 'Carlos Mendes',
    email: 'carlos@radiomocambique.co.mz',
    phone: '842345678',
    active: true,
  },
  {
    id: '2',
    name: 'Hotel Polana',
    type: 'venue',
    contactName: 'Ana Silva',
    email: 'ana@hotelpolana.co.mz',
    phone: '843456789',
    active: true,
  },
  {
    id: '3',
    name: 'Catering Deluxe',
    type: 'catering',
    contactName: 'Maria Costa',
    email: 'maria@cateringdeluxe.co.mz',
    phone: '844567890',
    active: true,
  },
];

const typeLabels: Record<string, string> = {
  media: 'Media',
  venue: 'Espaço',
  catering: 'Catering',
  technology: 'Tecnologia',
  other: 'Outro',
};

const typeColors: Record<string, string> = {
  media: 'bg-blue-100 text-blue-800',
  venue: 'bg-green-100 text-green-800',
  catering: 'bg-orange-100 text-orange-800',
  technology: 'bg-purple-100 text-purple-800',
  other: 'bg-gray-100 text-gray-800',
};

export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>(mockPartners);

  const handleDelete = (id: string) => {
    setPartners(partners.filter(p => p.id !== id));
    toast.success('Parceiro removido com sucesso!');
  };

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
              <p className="text-2xl font-bold text-content">{partners.length}</p>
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
              <p className="text-2xl font-bold text-content">{partners.filter(p => p.active).length}</p>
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
              {partners.map((partner) => (
                <tr key={partner.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4 font-medium text-content">{partner.name}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[partner.type]}`}>
                      {typeLabels[partner.type]}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 text-content-subtle">
                      <Phone size={14} />
                      {partner.contactName}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <a href={`mailto:${partner.email}`} className="flex items-center gap-2 text-primary hover:underline">
                      <Mail size={14} />
                      {partner.email}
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
