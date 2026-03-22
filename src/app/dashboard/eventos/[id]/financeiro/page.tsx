'use client';

import { useState } from 'react';
import { ArrowLeft, Download, TrendingUp, Users, DollarSign } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
}

const mockTransactions: Transaction[] = [
  { id: '1', description: 'Inscrição - João Silva', amount: 5000, type: 'income', date: '2026-01-15T10:00:00Z' },
  { id: '2', description: 'Inscrição - Maria Santos', amount: 5000, type: 'income', date: '2026-01-14T14:30:00Z' },
  { id: '3', description: 'Aluguer de equipamento', amount: 15000, type: 'expense', date: '2026-01-10T09:00:00Z' },
  { id: '4', description: 'Inscrição - Pedro Costa', amount: 5000, type: 'income', date: '2026-01-13T11:15:00Z' },
];

export default function EventFinancePage({ params }: { params: { id: string } }) {
  const [transactions] = useState<Transaction[]>(mockTransactions);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/dashboard/eventos/${params.id}`} className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
          <ArrowLeft size={24} className="text-content-subtle" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-content">Gestão Financeira</h1>
          <p className="text-content-subtle mt-1">Controle financeiro do evento #{params.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              <TrendingUp className="text-error rotate-180" size={24} />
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
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-warning-light rounded-lg">
              <Users className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Inscrições Pagas</p>
              <p className="text-2xl font-bold text-content">24</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-content">Transações</h2>
          <button className="btn-secondary flex items-center gap-2">
            <Download size={18} />
            Exportar
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-content">Descrição</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Tipo</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Valor</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Data</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4 font-medium text-content">{t.description}</td>
                  <td className="py-3 px-4">
                    <span className={`badge ${t.type === 'income' ? 'badge-success' : 'badge-error'}`}>
                      {t.type === 'income' ? 'Receita' : 'Despesa'}
                    </span>
                  </td>
                  <td className={`py-3 px-4 text-right font-medium ${t.type === 'income' ? 'text-success' : 'text-error'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </td>
                  <td className="py-3 px-4 text-content-subtle">
                    {new Date(t.date).toLocaleDateString('pt-PT')}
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
