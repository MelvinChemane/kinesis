'use client';

import { useState } from 'react';
import { Download, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface Transaction {
  id: string;
  date: string;
  description: string;
  category: 'sponsor' | 'ticket' | 'expense' | 'refund';
  type: 'income' | 'expense';
  amount: number;
  event?: string;
}

const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: '2026-01-15T10:00:00Z',
    description: 'Patrocínio - TechCorp',
    category: 'sponsor',
    type: 'income',
    amount: 500000,
    event: 'Conferência Tech 2026',
  },
  {
    id: '2',
    date: '2026-01-14T14:30:00Z',
    description: 'Bilhetes - João Silva',
    category: 'ticket',
    type: 'income',
    amount: 5000,
    event: 'Workshop React',
  },
  {
    id: '3',
    date: '2026-01-13T09:00:00Z',
    description: 'Aluguer de equipamento',
    category: 'expense',
    type: 'expense',
    amount: 75000,
    event: 'Conferência Tech 2026',
  },
  {
    id: '4',
    date: '2026-01-12T16:45:00Z',
    description: 'Patrocínio - Banco Nacional',
    category: 'sponsor',
    type: 'income',
    amount: 250000,
  },
];

const categoryLabels: Record<string, string> = {
  sponsor: 'Patrocínio',
  ticket: 'Bilhete',
  expense: 'Despesa',
  refund: 'Reembolso',
};

const categoryColors: Record<string, string> = {
  sponsor: 'bg-purple-100 text-purple-800',
  ticket: 'bg-green-100 text-green-800',
  expense: 'bg-red-100 text-red-800',
  refund: 'bg-orange-100 text-orange-800',
};

export default function TransactionsPage() {
  const [transactions] = useState<Transaction[]>(mockTransactions);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Transações</h1>
          <p className="text-content-subtle mt-1">Histórico de todas as transações financeiras</p>
        </div>
        <button className="btn-secondary flex items-center gap-2">
          <Download size={18} />
          Exportar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-success-light rounded-lg">
              <TrendingUp className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Receitas</p>
              <p className="text-2xl font-bold text-success">{formatCurrency(totalIncome)}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-error-light rounded-lg">
              <TrendingDown className="text-error" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Despesas</p>
              <p className="text-2xl font-bold text-error">{formatCurrency(totalExpense)}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-light rounded-lg">
              <DollarSign className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Saldo</p>
              <p className={`text-2xl font-bold ${balance >= 0 ? 'text-success' : 'text-error'}`}>
                {formatCurrency(balance)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-content">Data</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Descrição</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Categoria</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Evento</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Valor</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4 text-content-subtle">
                    {new Date(t.date).toLocaleDateString('pt-PT')}
                  </td>
                  <td className="py-3 px-4 font-medium text-content">{t.description}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryColors[t.category]}`}>
                      {categoryLabels[t.category]}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-content-subtle">{t.event || '-'}</td>
                  <td className={`py-3 px-4 text-right font-medium ${
                    t.type === 'income' ? 'text-success' : 'text-error'
                  }`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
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
