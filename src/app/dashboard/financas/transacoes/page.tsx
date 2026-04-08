'use client';

import { useEffect, useState } from 'react';
import { Download, TrendingDown, DollarSign, Loader2, Trash2, Plus } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { events, financial } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import type { Expense } from '@/types';

const categoryLabels: Record<string, string> = {
  venue: 'Local',
  catering: 'Catering',
  marketing: 'Marketing',
  equipment: 'Equipamento',
  staff: 'Pessoal',
  other: 'Outro',
};

const categoryColors: Record<string, string> = {
  venue: 'bg-blue-500 text-white',
  catering: 'bg-orange-500 text-white',
  marketing: 'bg-pink-500 text-white',
  equipment: 'bg-gray-500 text-white',
  staff: 'bg-purple-500 text-white',
  other: 'bg-gray-400 text-white',
};

interface ExpenseWithEvent extends Expense {
  event_title: string;
}

export default function TransactionsPage() {
  const [expenses, setExpenses] = useState<ExpenseWithEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch ALL expenses across all events
  useEffect(() => {
    const fetchAllExpenses = async () => {
      try {
        setLoading(true);
        // Get all events first
        const eventsResponse = await events.listAll();
        const eventsList = eventsResponse.data || eventsResponse;
        const eventsArray = Array.isArray(eventsList) ? eventsList : [];
        
        // Fetch expenses for each event and combine
        const allExpenses: ExpenseWithEvent[] = [];
        for (const event of eventsArray) {
          try {
            const expensesResponse = await financial.expenses.list(event.id);
            const expensesData = expensesResponse.data || expensesResponse;
            const expensesArray = Array.isArray(expensesData) ? expensesData : [];
            const expensesWithEvent = expensesArray.map((exp: Expense) => ({
              ...exp,
              event_title: event.title,
              event_id: event.id
            }));
            allExpenses.push(...expensesWithEvent);
          } catch (error) {
            console.error(`Error fetching expenses for event ${event.id}:`, error);
          }
        }
        
        setExpenses(allExpenses);
      } catch (error) {
        console.error('Error fetching expenses:', error);
        toast.error('Erro ao carregar transações');
      } finally {
        setLoading(false);
      }
    };

    fetchAllExpenses();
  }, []);

  const totalExpense = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

  const handleExport = () => {
    const headers = ['Data', 'Evento', 'Descrição', 'Categoria', 'Valor'];
    const rows = expenses.map(e => [
      new Date(e.date).toLocaleDateString('pt-PT'),
      e.event_title,
      e.description,
      categoryLabels[e.category] || e.category,
      e.amount.toString(),
    ]);
    
    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `transacoes-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    toast.success('CSV exportado com sucesso!');
  };

  const handleDelete = async (id: string) => {
    try {
      await financial.expenses.delete(id);
      setExpenses(expenses.filter(e => e.id !== id));
      toast.success('Transação eliminada com sucesso!');
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast.error('Erro ao eliminar transação');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-content">Transações</h1>
            <p className="text-content-subtle mt-1">Gerencie todas as transações dos eventos</p>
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
      {/* Header with create button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Transações</h1>
          <p className="text-content-subtle mt-1">Gerencie todas as transações dos eventos</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            disabled={expenses.length === 0}
            className="btn-outline flex items-center gap-2"
          >
            <Download size={18} />
            Exportar
          </button>
          <Link href="/dashboard/financas/transacoes/novo" className="btn-primary flex items-center gap-2">
            <Plus size={20} />
            Nova Transação
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-error-light rounded-lg">
              <TrendingDown className="text-error" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Total Despesas</p>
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
              <p className="text-sm text-content-subtle">Nº de Transações</p>
              <p className="text-2xl font-bold text-content">{expenses.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table with event column */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-content">Data</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Evento</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Descrição</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Categoria</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Valor</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Ações</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4 text-content-subtle">
                    {new Date(expense.date).toLocaleDateString('pt-PT')}
                  </td>
                  <td className="py-3 px-4">
                    <Link 
                      href={`/dashboard/eventos/${expense.event_id}/financeiro`}
                      className="text-primary hover:underline"
                    >
                      {expense.event_title}
                    </Link>
                  </td>
                  <td className="py-3 px-4 font-medium text-content">{expense.description}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${categoryColors[expense.category] || 'bg-gray-200'}`}>
                      {categoryLabels[expense.category] || expense.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-error">
                    -{formatCurrency(expense.amount)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="p-2 text-content-subtle hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {expenses.length === 0 && (
            <div className="text-center py-8">
              <p className="text-content-subtle">Nenhuma transação encontrada.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
