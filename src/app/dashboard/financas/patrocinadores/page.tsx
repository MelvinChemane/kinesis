'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, DollarSign, Star } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';

interface Sponsor {
  id: string;
  name: string;
  tier: 'platinum' | 'gold' | 'silver' | 'bronze';
  contribution: number;
  logo?: string;
  website?: string;
  active: boolean;
}

const mockSponsors: Sponsor[] = [
  {
    id: '1',
    name: 'TechCorp Moçambique',
    tier: 'platinum',
    contribution: 500000,
    website: 'https://techcorp.co.mz',
    active: true,
  },
  {
    id: '2',
    name: 'Banco Nacional',
    tier: 'gold',
    contribution: 250000,
    website: 'https://banco.co.mz',
    active: true,
  },
  {
    id: '3',
    name: 'Móvel Telecom',
    tier: 'silver',
    contribution: 100000,
    active: true,
  },
];

const tierLabels = {
  platinum: 'Platina',
  gold: 'Ouro',
  silver: 'Prata',
  bronze: 'Bronze',
};

const tierColors = {
  platinum: 'bg-purple-100 text-purple-800',
  gold: 'bg-yellow-100 text-yellow-800',
  silver: 'bg-gray-100 text-gray-800',
  bronze: 'bg-orange-100 text-orange-800',
};

export default function SponsorsPage() {
  const [sponsors, setSponsors] = useState<Sponsor[]>(mockSponsors);

  const totalContribution = sponsors.reduce((sum, s) => sum + s.contribution, 0);

  const handleDelete = (id: string) => {
    setSponsors(sponsors.filter(s => s.id !== id));
    toast.success('Patrocinador removido com sucesso!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Patrocinadores</h1>
          <p className="text-content-subtle mt-1">Gerencie os patrocinadores dos eventos</p>
        </div>
        <Link href="/dashboard/financas/patrocinadores/novo" className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Novo Patrocinador
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-light rounded-lg">
              <DollarSign className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Total Contribuições</p>
              <p className="text-2xl font-bold text-content">{formatCurrency(totalContribution)}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Star className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Patrocinadores</p>
              <p className="text-2xl font-bold text-content">{sponsors.length}</p>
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
                <th className="text-left py-3 px-4 font-semibold text-content">Tier</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Contribuição</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Website</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Ações</th>
              </tr>
            </thead>
            <tbody>
              {sponsors.map((sponsor) => (
                <tr key={sponsor.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4 font-medium text-content">{sponsor.name}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${tierColors[sponsor.tier]}`}>
                      {tierLabels[sponsor.tier]}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-content">
                    {formatCurrency(sponsor.contribution)}
                  </td>
                  <td className="py-3 px-4">
                    {sponsor.website && (
                      <a
                        href={sponsor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm"
                      >
                        Visitar site
                      </a>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/dashboard/financas/patrocinadores/${sponsor.id}/editar`}
                        className="p-2 text-content-subtle hover:text-primary transition-colors"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(sponsor.id)}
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
