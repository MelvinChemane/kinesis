'use client';

import { useEffect, useState } from 'react';
import { QrCode, Search, CheckCircle, XCircle, Camera, Users, Calendar, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { events, registrations, checkin } from '@/lib/api';
import type { Event, Registration } from '@/types';

interface EventWithStats extends Event {
  checkedInCount?: number;
}

export default function CheckInPage() {
  const [eventList, setEventList] = useState<EventWithStats[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [participantList, setParticipantList] = useState<Registration[]>([]);
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingParticipants, setLoadingParticipants] = useState(false);
  const [qrInput, setQrInput] = useState('');

  // Fetch events on mount
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await events.list();
        const eventsData = response.data || response;
        const eventsArray = Array.isArray(eventsData) ? eventsData : eventsData?.items || [];
        
        // Fetch check-in stats for each event
        const eventsWithStats = await Promise.all(
          eventsArray.map(async (event: Event) => {
            try {
              const statsRes = await checkin.stats(event.id);
              const stats = statsRes.data || statsRes;
              return { ...event, checkedInCount: stats?.checked_in_count || 0 };
            } catch {
              return { ...event, checkedInCount: 0 };
            }
          })
        );
        
        setEventList(eventsWithStats);
      } catch (error) {
        console.error('Error fetching events:', error);
        toast.error('Erro ao carregar eventos');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Fetch participants when event is selected
  useEffect(() => {
    if (!selectedEvent) return;

    const fetchParticipants = async () => {
      try {
        setLoadingParticipants(true);
        const response = await registrations.listByEvent(selectedEvent);
        const regsData = response.data || response;
        const regsArray = Array.isArray(regsData) ? regsData : regsData?.items || [];
        setParticipantList(regsArray);
      } catch (error) {
        console.error('Error fetching participants:', error);
        toast.error('Erro ao carregar participantes');
      } finally {
        setLoadingParticipants(false);
      }
    };

    fetchParticipants();
  }, [selectedEvent]);

  const filteredParticipants = participantList.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone?.includes(searchQuery)
  );

  const checkedInCount = participantList.filter(p => p.check_in_status === 'checked_in').length;
  const pendingCount = participantList.filter(p => p.check_in_status !== 'checked_in').length;

  const handleCheckIn = async (participantId: string) => {
    if (!selectedEvent) return;
    
    try {
      await checkin.manual({ registration_id: participantId });
      
      // Update local state
      setParticipantList(prev =>
        prev.map(p =>
          p.id === participantId
            ? { ...p, check_in_status: 'checked_in' as const }
            : p
        )
      );
      toast.success('Check-in realizado com sucesso!');
    } catch (error) {
      console.error('Check-in error:', error);
      toast.error('Erro ao realizar check-in');
    }
  };

  const handleQRScan = async () => {
    if (!qrInput.trim() || !selectedEvent) {
      toast.error('Por favor, insira o código QR');
      return;
    }

    try {
      setScanning(true);
      const response = await checkin.scan({ 
        qr_code: qrInput.trim(), 
        event_id: selectedEvent 
      });
      
      const result = response.data || response;
      
      if (result.success) {
        toast.success(`Check-in realizado: ${result.participant_name}`);
        // Refresh participants list
        const regsRes = await registrations.listByEvent(selectedEvent);
        const regsData = regsRes.data || regsRes;
        setParticipantList(Array.isArray(regsData) ? regsData : regsData?.items || []);
        setQrInput('');
      } else {
        toast.error(result.message || 'QR Code inválido');
      }
    } catch (error) {
      console.error('QR scan error:', error);
      toast.error('Erro ao ler QR Code');
    } finally {
      setScanning(false);
    }
  };

  // Event Selection View
  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-content">Check-In</h1>
          <p className="text-content-subtle mt-1">Selecione um evento para gerenciar o check-in</p>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar eventos...</span>
        </div>
      </div>
    );
  }

  if (!selectedEvent) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-content">Check-In</h1>
          <p className="text-content-subtle mt-1">Selecione um evento para gerenciar o check-in</p>
        </div>

        {eventList.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-content-subtle">Nenhum evento encontrado.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {eventList.map((event) => (
              <div
                key={event.id}
                onClick={() => setSelectedEvent(event.id)}
                className="card cursor-pointer hover:border-primary transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-content">{event.title}</h3>
                    <p className="text-sm text-content-subtle mt-1 flex items-center gap-1">
                      <Calendar size={14} />
                      {new Date(event.date_start).toLocaleDateString('pt-PT')}
                    </p>
                  </div>
                  <div className="p-2 bg-primary-light rounded-lg">
                    <QrCode className="text-primary" size={20} />
                  </div>
                </div>
                
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-content-subtle" />
                    <span className="text-sm text-content-subtle">
                      {event.checkedInCount || 0}/{event.registered_count || 0}
                    </span>
                  </div>
                  <div className="flex-1 bg-surface-muted rounded-full h-2">
                    <div
                      className="bg-success h-2 rounded-full transition-all"
                      style={{ 
                        width: `${event.registered_count ? ((event.checkedInCount || 0) / event.registered_count) * 100 : 0}%` 
                      }}
                    />
                  </div>
                </div>
                
                <p className="text-xs text-content-subtle mt-2">
                  {event.registered_count 
                    ? Math.round(((event.checkedInCount || 0) / event.registered_count) * 100) 
                    : 0}% concluído
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Check-in View for Selected Event
  const currentEvent = eventList.find(e => e.id === selectedEvent);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedEvent(null)}
            className="p-2 hover:bg-surface-muted rounded-lg transition-colors"
          >
            <span className="text-content-subtle">← Voltar</span>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-content">{currentEvent?.title}</h1>
            <p className="text-content-subtle mt-1">
              {checkedInCount} de {participantList.length} check-ins realizados
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card border-l-4 border-l-success">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-success-light rounded-lg">
              <CheckCircle className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Presentes</p>
              <p className="text-2xl font-bold text-success">{checkedInCount}</p>
            </div>
          </div>
        </div>
        <div className="card border-l-4 border-l-warning">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-warning-light rounded-lg">
              <XCircle className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Pendentes</p>
              <p className="text-2xl font-bold text-warning">{pendingCount}</p>
            </div>
          </div>
        </div>
        <div className="card border-l-4 border-l-primary">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-light rounded-lg">
              <Users className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Total</p>
              <p className="text-2xl font-bold text-content">{participantList.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* QR Scanner */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-lg font-semibold text-content mb-4">Leitor QR</h2>
            <div className="space-y-4">
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQRScan()}
                className="input-field"
                placeholder="Cole o código QR aqui..."
              />
              <button
                onClick={handleQRScan}
                disabled={scanning || !qrInput.trim()}
                className="w-full btn-primary flex items-center justify-center gap-2"
              >
                {scanning ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Camera size={18} />
                )}
                {scanning ? 'A processar...' : 'Escanear QR Code'}
              </button>
            </div>
            <p className="text-xs text-content-subtle mt-3 text-center">
              Ou pressione Enter após inserir o código
            </p>
          </div>
        </div>

        {/* Participants List */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field pl-10"
                  placeholder="Pesquisar por nome, email ou telefone..."
                />
              </div>
            </div>

            {loadingParticipants ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="animate-spin text-primary" size={24} />
                <span className="ml-2 text-content-subtle">A carregar participantes...</span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold text-content">Participante</th>
                      <th className="text-left py-3 px-4 font-semibold text-content">Estado</th>
                      <th className="text-center py-3 px-4 font-semibold text-content">Check-in</th>
                      <th className="text-right py-3 px-4 font-semibold text-content">Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParticipants.map((participant) => (
                      <tr 
                        key={participant.id} 
                        className={`border-b border-border last:border-0 ${
                          participant.check_in_status === 'checked_in' ? 'bg-success/5' : ''
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-content">{participant.name}</p>
                            <p className="text-sm text-content-subtle">{participant.email}</p>
                            <p className="text-xs text-content-subtle">{participant.phone}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`badge ${
                            participant.status === 'confirmed' ? 'badge-success' : 
                            participant.status === 'pending' ? 'badge-warning' : 'badge-error'
                          }`}>
                            {participant.status === 'confirmed' ? 'Confirmado' : 
                             participant.status === 'pending' ? 'Pendente' : 'Cancelado'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {participant.check_in_status === 'checked_in' ? (
                            <div className="flex flex-col items-center gap-1">
                              <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-success text-white rounded-full text-sm font-medium">
                                <CheckCircle size={16} />
                                Presente
                              </span>
                            </div>
                          ) : (
                            <div className="flex justify-center">
                              <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-surface border-2 border-warning text-warning rounded-full text-sm font-medium">
                                <XCircle size={16} />
                                Pendente
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {participant.check_in_status !== 'checked_in' && participant.status === 'confirmed' && (
                            <button
                              onClick={() => handleCheckIn(participant.id)}
                              className="btn-primary text-sm"
                            >
                              Check-In
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredParticipants.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-content-subtle">Nenhum participante encontrado.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
