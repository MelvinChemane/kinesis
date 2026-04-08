'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Loader2, FileText, Calendar } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { questionnaires, events } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { Questionnaire, Event } from '@/types';

export default function QuestionnairesPage() {
  const [questionnaireList, setQuestionnaireList] = useState<Questionnaire[]>([]);
  const [eventList, setEventList] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [loadingQuestionnaires, setLoadingQuestionnaires] = useState(false);

  // Fetch events on mount
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await events.list();
        const eventsData = response.data || response;
        const eventsArray = Array.isArray(eventsData) ? eventsData : eventsData?.items || [];
        setEventList(eventsArray);
        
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

  // Fetch questionnaires when event is selected
  useEffect(() => {
    if (!selectedEvent) return;

    const fetchQuestionnaires = async () => {
      try {
        setLoadingQuestionnaires(true);
        const response = await questionnaires.listByEvent(selectedEvent);
        const qData = response.data || response;
        setQuestionnaireList(Array.isArray(qData) ? qData : []);
      } catch (error) {
        console.error('Error fetching questionnaires:', error);
        toast.error('Erro ao carregar questionários');
      } finally {
        setLoadingQuestionnaires(false);
      }
    };

    fetchQuestionnaires();
  }, [selectedEvent]);

  const handleDelete = async (id: string) => {
    try {
      // Note: API might not have delete endpoint for questionnaires
      toast.info('Funcionalidade de eliminação não disponível');
    } catch (error) {
      toast.error('Erro ao eliminar questionário');
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'pre_event': return 'Pré-Evento';
      case 'post_event': return 'Pós-Evento';
      default: return type;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-content">Questionários</h1>
            <p className="text-content-subtle mt-1">Gerencie os questionários dos eventos</p>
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
          <h1 className="text-2xl font-bold text-content">Questionários</h1>
          <p className="text-content-subtle mt-1">Gerencie os questionários dos eventos</p>
        </div>
        <Link 
          href={selectedEvent ? `/dashboard/questionarios/novo?event_id=${selectedEvent}` : '#'} 
          className={`btn-primary flex items-center gap-2 ${!selectedEvent ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Plus size={20} />
          Novo Questionário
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
        <div className="card">
          {loadingQuestionnaires ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="animate-spin text-primary" size={24} />
              <span className="ml-2 text-content-subtle">A carregar questionários...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-content">Nome</th>
                    <th className="text-left py-3 px-4 font-semibold text-content">Tipo</th>
                    <th className="text-left py-3 px-4 font-semibold text-content">Perguntas</th>
                    <th className="text-left py-3 px-4 font-semibold text-content">Criado em</th>
                    <th className="text-right py-3 px-4 font-semibold text-content">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {questionnaireList.map((q) => (
                    <tr key={q.id} className="border-b border-border last:border-0">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary-light rounded-lg">
                            <FileText className="text-primary" size={18} />
                          </div>
                          <span className="font-medium text-content">{q.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`badge ${q.type === 'pre_event' ? 'badge-primary' : 'badge-success'}`}>
                          {getTypeLabel(q.type)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-content">
                        {q.questions?.length || 0} perguntas
                      </td>
                      <td className="py-3 px-4 text-content-subtle">
                        {formatDate(q.created_at)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/dashboard/questionarios/${q.id}/respostas`}
                            className="btn-outline text-sm"
                          >
                            Ver Respostas
                          </Link>
                          <Link
                            href={`/dashboard/questionarios/${q.id}/editar`}
                            className="p-2 text-content-subtle hover:text-primary transition-colors"
                          >
                            <Edit size={18} />
                          </Link>
                          <button
                            onClick={() => handleDelete(q.id)}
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
              {questionnaireList.length === 0 && (
                <div className="text-center py-8">
                  <FileText size={48} className="mx-auto text-content-subtle mb-4" />
                  <p className="text-content-subtle">Nenhum questionário encontrado para este evento.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!selectedEvent && (
        <div className="card text-center py-12">
          <Calendar size={48} className="mx-auto text-content-subtle mb-4" />
          <p className="text-content-subtle">Selecione um evento para ver os questionários.</p>
        </div>
      )}
    </div>
  );
}
