'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { events, financial } from '@/lib/api';
import type { Expense } from '@/types';

const categoryLabels: Record<string, string> = {
  venue: 'Local',
  catering: 'Catering',
  marketing: 'Marketing',
  equipment: 'Equipamento',
  staff: 'Pessoal',
  materials: 'Materiais',
  other: 'Outro',
};

export default function NewTransactionPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [eventList, setEventList] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    event_id: '',
    description: '',
    category: 'other',
    amount: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await events.listAll();
        const eventsData = response.data || response;
        setEventList(Array.isArray(eventsData) ? eventsData : []);
      } catch (error) {
        console.error('Error fetching events:', error);
        toast.error('Erro ao carregar eventos');
      }
    };
    fetchEvents();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const expenseData: Omit<Expense, 'id'> = {
        event_id: formData.event_id,
        description: formData.description,
        category: formData.category as Expense['category'],
        amount: parseFloat(formData.amount),
        date: new Date(formData.date).toISOString(),
      };

      await financial.expenses.create(expenseData);
      toast.success('Transação criada com sucesso!');
      router.push('/dashboard/financas/transacoes');
    } catch (error) {
      console.error('Error creating transaction:', error);
      toast.error('Erro ao criar transação');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/financas/transacoes" className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
          <ArrowLeft size={24} className="text-content-subtle" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-content">Nova Transação</h1>
          <p className="text-content-subtle mt-1">Registe uma nova despesa</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="label">Evento *</label>
              <select
                value={formData.event_id}
                onChange={(e) => setFormData({ ...formData, event_id: e.target.value })}
                className="input-field"
                required
              >
                <option value="">Selecione um evento...</option>
                {eventList.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="label">Descrição *</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field"
                placeholder="Ex: Aluguer de equipamento de som"
                required
              />
            </div>

            <div>
              <label className="label">Categoria *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input-field"
                required
              >
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Valor (MZN) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="input-field"
                placeholder="Ex: 5000.00"
                required
              />
            </div>

            <div>
              <label className="label">Data *</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Link href="/dashboard/financas/transacoes" className="btn-ghost">
              Cancelar
            </Link>
            <button
              type="submit"
              className="btn-primary flex items-center gap-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  A guardar...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Criar Transação
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
