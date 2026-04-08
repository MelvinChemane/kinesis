'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, DollarSign, Star, Loader2, Calendar } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { events, financial } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import type { Event, Sponsor } from '@/types';

const tierLabels: Record<string, string> = {
  platinum: 'Platina',
  gold: 'Ouro',
  silver: 'Prata',
  bronze: 'Bronze',
};

const tierColors: Record<string, string> = {
  platinum: 'bg-purple-500 text-white',
  gold: 'bg-amber-500 text-white',
  silver: 'bg-gray-400 text-white',
  bronze: 'bg-orange-600 text-white',
};

export default function SponsorsPage() {
  const [eventList, setEventList] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSponsors, setLoadingSponsors] = useState(false);

  // Fetch events on mount
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await events.list();
        const eventsData = response.data || response;
        const eventsArray = Array.isArray(eventsData) ? eventsData : eventsData?.items || [];
        setEventList(eventsArray);
        
        // Auto-select first event if available
        if (eventsArray.length > 0 && !selectedEvent) {
          setSelectedEvent(eventsArray[0].id);
        }
      } catch (error) {
        console.error('Error fetching events:', error);
        toast.error('Erro ao carregar eventos');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Fetch sponsors when event is selected
  useEffect(() => {
    if (!selectedEvent) return;

    const fetchSponsors = async () => {
      try {
        setLoadingSponsors(true);
        const response = await financial.sponsors.list(selectedEvent);
        const sponsorsData = response.data || response;
        setSponsors(Array.isArray(sponsorsData) ? sponsorsData : []);
      } catch (error) {
        console.error('Error fetching sponsors:', error);
        toast.error('Erro ao carregar patrocinadores');
      } finally {
        setLoadingSponsors(false);
      }
    };

    fetchSponsors();
  }, [selectedEvent]);

  const totalContribution = sponsors.reduce((sum, s) => sum + (s.amount || 0), 0);

  const handleDelete = async (id: string) => {
    try {
      await financial.sponsors.delete(id);
      setSponsors(sponsors.filter(s => s.id !== id));
      toast.success('Patrocinador removido com sucesso!');
    } catch (error) {
      console.error('Error deleting sponsor:', error);
      toast.error('Erro ao remover patrocinador');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-content">Patrocinadores</h1>
            <p className="text-content-subtle mt-1">Gerencie os patrocinadores dos eventos</p>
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
          <h1 className="text-2xl font-bold text-content">Patrocinadores</h1>
          <p className="text-content-subtle mt-1">Gerencie os patrocinadores dos eventos</p>
        </div>
        <Link 
          href={selectedEvent ? `/dashboard/financas/patrocinadores/novo?event_id=${selectedEvent}` : '#'} 
          className={`btn-primary flex items-center gap-2 ${!selectedEvent ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Plus size={20} />
          Novo Patrocinador
        </Link>
      </div>

      {/* Event Selector */}
      <div className="card">
        <label className="label">Selecionar Evento</label>
        <select
          value={selectedEvent}
          onChange={(e) => setSelectedEvent(e.target.value)}
          className="input-field"
        >
          <option value="">Selecione um evento...</option>
          {eventList.map((event) => (
            <option key={event.id} value={event.id}>
              {event.title} - {new Date(event.date_start).toLocaleDateString('pt-PT')}
            </option>
          ))}
        </select>
      </div>

      {selectedEvent && (
        <>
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
            {loadingSponsors ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="animate-spin text-primary" size={24} />
                <span className="ml-2 text-content-subtle">A carregar patrocinadores...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold text-content">Nome</th>
                      <th className="text-left py-3 px-4 font-semibold text-content">Tier</th>
                      <th className="text-right py-3 px-4 font-semibold text-content">Contribuição</th>
                      <th className="text-left py-3 px-4 font-semibold text-content">Contacto</th>
                      <th className="text-center py-3 px-4 font-semibold text-content">Visível</th>
                      <th className="text-right py-3 px-4 font-semibold text-content">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sponsors.map((sponsor) => (
                      <tr key={sponsor.id} className="border-b border-border last:border-0">
                        <td className="py-3 px-4 font-medium text-content">{sponsor.name}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${tierColors[sponsor.tier] || 'bg-gray-200'}`}>
                            {tierLabels[sponsor.tier] || sponsor.tier}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-content">
                          {formatCurrency(sponsor.amount)}
                        </td>
                        <td className="py-3 px-4 text-content-subtle">{sponsor.contact}</td>
                        <td className="py-3 px-4 text-center">
                          {sponsor.display_on_event ? (
                            <span className="badge badge-success">Sim</span>
                          ) : (
                            <span className="badge badge-secondary">Não</span>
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
                {sponsors.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-content-subtle">Nenhum patrocinador encontrado para este evento.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {!selectedEvent && (
        <div className="card text-center py-12">
          <Calendar size={48} className="mx-auto text-content-subtle mb-4" />
          <p className="text-content-subtle">Selecione um evento para ver os patrocinadores.</p>
        </div>
      )}
    </div>
  );
}
