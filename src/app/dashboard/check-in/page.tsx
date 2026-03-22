'use client';

import { useState } from 'react';
import { QrCode, Search, CheckCircle, XCircle, Camera, Users, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface Event {
  id: string;
  title: string;
  date: string;
  totalRegistrations: number;
  checkedIn: number;
}

interface Participant {
  id: string;
  name: string;
  email: string;
  phone: string;
  checkedIn: boolean;
  checkInTime?: string;
  ticketType: string;
}

const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Conferência Tech 2026',
    date: '2026-02-15',
    totalRegistrations: 150,
    checkedIn: 89,
  },
  {
    id: '2',
    title: 'Workshop React',
    date: '2026-02-20',
    totalRegistrations: 50,
    checkedIn: 12,
  },
  {
    id: '3',
    title: 'Networking Empresarial',
    date: '2026-03-01',
    totalRegistrations: 80,
    checkedIn: 0,
  },
];

const mockParticipants: Record<string, Participant[]> = {
  '1': [
    { id: 'p1', name: 'João Silva', email: 'joao@email.pt', phone: '841234567', checkedIn: true, checkInTime: '2026-02-15T09:30:00Z', ticketType: 'VIP' },
    { id: 'p2', name: 'Maria Santos', email: 'maria@email.pt', phone: '842345678', checkedIn: false, ticketType: 'Standard' },
    { id: 'p3', name: 'Pedro Costa', email: 'pedro@email.pt', phone: '843456789', checkedIn: false, ticketType: 'Standard' },
    { id: 'p4', name: 'Ana Pereira', email: 'ana@email.pt', phone: '844567890', checkedIn: true, checkInTime: '2026-02-15T09:45:00Z', ticketType: 'VIP' },
  ],
  '2': [
    { id: 'p5', name: 'Carlos Mendes', email: 'carlos@email.pt', phone: '845678901', checkedIn: true, checkInTime: '2026-02-20T14:00:00Z', ticketType: 'Standard' },
    { id: 'p6', name: 'Sofia Lima', email: 'sofia@email.pt', phone: '846789012', checkedIn: false, ticketType: 'Standard' },
  ],
  '3': [
    { id: 'p7', name: 'Miguel Torres', email: 'miguel@email.pt', phone: '847890123', checkedIn: false, ticketType: 'Early Bird' },
  ],
};

export default function CheckInPage() {
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [participants, setParticipants] = useState<Record<string, Participant[]>>(mockParticipants);
  const [scanning, setScanning] = useState(false);

  const currentParticipants = selectedEvent ? participants[selectedEvent] || [] : [];
  
  const filteredParticipants = currentParticipants.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone.includes(searchQuery)
  );

  const checkedInCount = currentParticipants.filter(p => p.checkedIn).length;
  const pendingCount = currentParticipants.filter(p => !p.checkedIn).length;

  const handleCheckIn = (participantId: string) => {
    if (!selectedEvent) return;
    
    setParticipants(prev => ({
      ...prev,
      [selectedEvent]: prev[selectedEvent].map(p => 
        p.id === participantId 
          ? { ...p, checkedIn: true, checkInTime: new Date().toISOString() }
          : p
      )
    }));
    toast.success('Check-in realizado com sucesso!');
  };

  const handleCheckInAll = () => {
    if (!selectedEvent) return;
    
    const pendingParticipants = currentParticipants.filter(p => !p.checkedIn);
    if (pendingParticipants.length === 0) {
      toast.info('Todos os participantes já fizeram check-in!');
      return;
    }
    
    setParticipants(prev => ({
      ...prev,
      [selectedEvent]: prev[selectedEvent].map(p => 
        !p.checkedIn 
          ? { ...p, checkedIn: true, checkInTime: new Date().toISOString() }
          : p
      )
    }));
    toast.success(`${pendingParticipants.length} check-ins realizados!`);
  };

  const startScanning = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      toast.success('QR Code lido com sucesso!');
    }, 3000);
  };

  // Event Selection View
  if (!selectedEvent) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-content">Check-In</h1>
          <p className="text-content-subtle mt-1">Selecione um evento para gerenciar o check-in</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockEvents.map((event) => (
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
                    {new Date(event.date).toLocaleDateString('pt-PT')}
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
                    {event.checkedIn}/{event.totalRegistrations}
                  </span>
                </div>
                <div className="flex-1 bg-surface-muted rounded-full h-2">
                  <div
                    className="bg-success h-2 rounded-full transition-all"
                    style={{ width: `${(event.checkedIn / event.totalRegistrations) * 100}%` }}
                  />
                </div>
              </div>
              
              <p className="text-xs text-content-subtle mt-2">
                {Math.round((event.checkedIn / event.totalRegistrations) * 100)}% concluído
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Check-in View for Selected Event
  const currentEvent = mockEvents.find(e => e.id === selectedEvent);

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
              {checkedInCount} de {currentParticipants.length} check-ins realizados
            </p>
          </div>
        </div>
        <button
          onClick={handleCheckInAll}
          className="btn-primary flex items-center gap-2"
        >
          <CheckCircle size={18} />
          Check-in em Massa
        </button>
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
              <p className="text-2xl font-bold text-content">{currentParticipants.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* QR Scanner */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-lg font-semibold text-content mb-4">Leitor QR</h2>
            <div className="aspect-square bg-surface-muted rounded-xl flex items-center justify-center relative overflow-hidden">
              {scanning ? (
                <div className="text-center">
                  <Camera size={48} className="mx-auto text-primary animate-pulse" />
                  <p className="mt-2 text-sm text-content-subtle">A ler QR Code...</p>
                </div>
              ) : (
                <div className="text-center">
                  <QrCode size={48} className="mx-auto text-content-subtle" />
                  <p className="mt-2 text-sm text-content-subtle">Clique para iniciar</p>
                </div>
              )}
            </div>
            <button
              onClick={startScanning}
              disabled={scanning}
              className="w-full mt-4 btn-primary"
            >
              {scanning ? 'A ler...' : 'Escanear QR Code'}
            </button>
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

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-content">Participante</th>
                    <th className="text-left py-3 px-4 font-semibold text-content">Bilhete</th>
                    <th className="text-center py-3 px-4 font-semibold text-content">Estado</th>
                    <th className="text-right py-3 px-4 font-semibold text-content">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredParticipants.map((participant) => (
                    <tr 
                      key={participant.id} 
                      className={`border-b border-border last:border-0 ${
                        participant.checkedIn ? 'bg-success/5' : ''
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
                        <span className="badge badge-secondary">{participant.ticketType}</span>
                      </td>
                      <td className="py-3 px-4">
                        {participant.checkedIn ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-success text-white rounded-full text-sm font-medium">
                              <CheckCircle size={16} />
                              Presente
                            </span>
                            <span className="text-xs text-content-subtle">
                              {new Date(participant.checkInTime!).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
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
                        {!participant.checkedIn && (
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
