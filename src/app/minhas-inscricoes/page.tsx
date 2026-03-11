'use client';

import { useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { mockRegistrations } from '@/lib/mock-data';
import { formatDate } from '@/lib/utils';
import { QRCodeDisplay } from '@/components/ui/QRCodeDisplay';
import { Modal } from '@/components/ui/Modal';
import { Eye } from 'lucide-react';

interface RegistrationTableItem {
  id: string;
  event_name: string;
  date: string;
  status: string;
  check_in_status: string;
  payment_status: string;
}

export default function MyRegistrationsPage() {
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState<string | null>(null);

  const registrations: RegistrationTableItem[] = mockRegistrations.map((r) => ({
   id: r.id,
    event_name: r.event?.title || 'Evento Exemplo',
    date: r.created_at,
   status: r.status,
   check_in_status: r.check_in_status,
    payment_status: r.payment_status,
  }));

  const columns: ColumnDef<RegistrationTableItem>[] = [
    {
      accessorKey: 'event_name',
      header: 'Evento',
      cell: ({ getValue }) => (
        <div className="font-medium text-content">{getValue<string>()}</div>
      ),
    },
    {
      accessorKey: 'date',
      header: 'Data Inscrição',
      cell: ({ getValue }) => formatDate(getValue<string>()),
    },
    {
      accessorKey: 'status',
      header: 'Estado',
      cell: ({ getValue }) => {
       const statusMap: Record<string, 'success' | 'warning' | 'danger'> = {
         confirmed: 'success',
          pending: 'warning',
          cancelled: 'danger',
        };
       return <Badge variant={statusMap[getValue<string>()] || 'default'}>{getValue<string>()}</Badge>;
      },
    },
    {
      accessorKey: 'check_in_status',
      header: 'Check-in',
      cell: ({ getValue }) => (
        <Badge variant={getValue<string>() === 'checked_in' ? 'success' : 'warning'}>
          {getValue<string>() === 'checked_in' ? 'Feito' : 'Pendente'}
        </Badge>
      ),
    },
    {
      accessorKey: 'payment_status',
      header: 'Pagamento',
      cell: ({ getValue }) => (
        <Badge
        variant={
           getValue<string>() === 'paid' ? 'success' :
           getValue<string>() === 'pending' ? 'warning' :
            'info'
          }
        >
          {getValue<string>() === 'free' ? 'Gratuito' : getValue<string>()}
        </Badge>
      ),
    },
    {
     id: 'actions',
      header: 'Ações',
      cell: ({ row }) => (
        <button
         onClick={() => {
           setSelectedRegistration(row.original.id);
           setShowTicketModal(true);
          }}
         className="p-2 hover:bg-surface-muted rounded transition-colors"
          title="Ver Bilhete"
        >
          <Eye size={16} className="text-content-subtle" />
        </button>
      ),
    },
  ];

 return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-content">As Minhas Inscrições</h1>
        <p className="text-content-subtle mt-1">Histórico de todas as suas inscrições</p>
      </div>

      <DataTable columns={columns} data={registrations} pageSize={10} emptyMessage="Sem inscrições encontradas" />

      {/* Ticket Modal */}
      <Modal
      isOpen={showTicketModal}
      onClose={() => setShowTicketModal(false)}
        title="Bilhete"
        size="md"
      >
        <div className="text-center py-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-content mb-2">
              {mockRegistrations.find(r => r.id === selectedRegistration)?.event?.title || 'Evento'}
            </h3>
            <p className="text-sm text-content-subtle">
              Participante: {mockRegistrations.find(r => r.id === selectedRegistration)?.name}
            </p>
          </div>
          
          <QRCodeDisplay 
          value={mockRegistrations.find(r => r.id === selectedRegistration)?.qr_code || 'REG-DEFAULT'}
           size={200}
          />
          
          <p className="text-xs text-content-subtle mt-4">
            Mostre este QR code no check-in do evento
          </p>
          
          <div className="mt-6">
            <button onClick={() => setShowTicketModal(false)} className="btn-primary">
              Fechar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
