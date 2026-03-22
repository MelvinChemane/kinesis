'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { events } from '@/lib/api';
import type { Event, EventFormData } from '@/types';

export default function EditEventPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [event, setEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    date_start: '',
    date_end: '',
    capacity: '',
    price: '',
    category: 'conference',
    is_active: true,
  });

  // Fetch event data
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setIsFetching(true);
        const response = await events.getById(params.id);
        console.log('Event fetched:', response);
        
        // Handle both wrapped and unwrapped responses
        const eventData = response.data || response;
        setEvent(eventData);
        
        // Format dates for datetime-local input
        const formatDateForInput = (dateString: string) => {
          const date = new Date(dateString);
          return date.toISOString().slice(0, 16);
        };
        
        setFormData({
          title: eventData.title || '',
          description: eventData.description || '',
          location: eventData.location || '',
          date_start: eventData.date_start ? formatDateForInput(eventData.date_start) : '',
          date_end: eventData.date_end ? formatDateForInput(eventData.date_end) : '',
          capacity: eventData.capacity?.toString() || '',
          price: eventData.price?.toString() || '',
          category: eventData.category || 'conference',
          is_active: eventData.is_active ?? true,
        });
      } catch (error) {
        console.error('Error fetching event:', error);
        toast.error('Erro ao carregar evento. Tente novamente.');
      } finally {
        setIsFetching(false);
      }
    };

    fetchEvent();
  }, [params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const updateData: Partial<EventFormData> = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        date_start: new Date(formData.date_start).toISOString(),
        date_end: new Date(formData.date_end).toISOString(),
        capacity: parseInt(formData.capacity),
        price: parseFloat(formData.price) || 0,
        category: formData.category,
        is_active: formData.is_active,
      };

      console.log('Updating event with data:', updateData);

      await events.update(params.id, updateData);
      toast.success('Evento atualizado com sucesso!');
      
      // Redirect to events list
      router.push('/dashboard/eventos');
    } catch (error) {
      console.error('Error updating event:', error);
      toast.error('Erro ao atualizar evento. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/eventos" className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
            <ArrowLeft size={24} className="text-content-subtle" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-content">Editar Evento</h1>
          </div>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar evento...</span>
        </div>
      </div>
    );
  }

  if (!event && !isFetching) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/eventos" className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
            <ArrowLeft size={24} className="text-content-subtle" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-content">Editar Evento</h1>
          </div>
        </div>
        <div className="card text-center py-12">
          <p className="text-content-subtle">Evento não encontrado.</p>
          <Link href="/dashboard/eventos" className="btn-primary mt-4 inline-block">
            Voltar para Eventos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/eventos" className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
          <ArrowLeft size={24} className="text-content-subtle" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-content">Editar Evento</h1>
          <p className="text-content-subtle mt-1">Atualize os detalhes do evento #{params.id}</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="label">Título do Evento *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">Descrição *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field min-h-[120px]"
                required
              />
            </div>

            <div>
              <label className="label">Localização *</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="input-field"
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
                <option value="conference">Conferência</option>
                <option value="workshop">Workshop</option>
                <option value="networking">Networking</option>
                <option value="social">Evento Social</option>
                <option value="other">Outro</option>
              </select>
            </div>

            <div>
              <label className="label">Data de Início *</label>
              <input
                type="datetime-local"
                value={formData.date_start}
                onChange={(e) => setFormData({ ...formData, date_start: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">Data de Fim *</label>
              <input
                type="datetime-local"
                value={formData.date_end}
                onChange={(e) => setFormData({ ...formData, date_end: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">Capacidade *</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="input-field"
                min="1"
                required
              />
            </div>

            <div>
              <label className="label">Preço (MZN) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">Status</label>
              <select
                value={formData.is_active ? 'true' : 'false'}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'true' })}
                className="input-field"
              >
                <option value="true">Ativo</option>
                <option value="false">Inativo</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Link href="/dashboard/eventos" className="btn-ghost">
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
                  Guardar Alterações
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
