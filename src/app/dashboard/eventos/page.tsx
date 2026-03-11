'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Users, Euro, Trash2 } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { mockEvents } from '@/lib/mock-data';
import { formatDate, formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

interface EventTableItem {
  id: string;
  title: string;
  category: string;
  date: string;
  capacity: number;
 registrations: number;
  price: number;
  is_active: boolean;
}

export default function EventsManagementPage() {
 const [showCreateModal, setShowCreateModal] = useState(false);
 const [showDeleteDialog, setShowDeleteDialog] = useState(false);
 const [selectedEvent, setSelectedEvent] = useState<string | null>(null);

const events: EventTableItem[] = mockEvents.map((e) => ({
  id: e.id,
   title: e.title,
   category: e.category,
   date: e.date_start,
   capacity: e.capacity,
  registrations: e.registered_count,
  price: e.price,
  is_active: e.is_active,
 }));

const handleDelete = () => {
  if (selectedEvent) {
    toast.success('Evento eliminado com sucesso!');
  setSelectedEvent(null);
  }
 };

const columns: ColumnDef<EventTableItem>[] = [
   {
    accessorKey: 'title',
     header: 'Evento',
     cell: ({ getValue }) => (
      <div>
        <p className="font-medium text-content">{getValue<string>()}</p>
       </div>
     ),
   },
   {
    accessorKey: 'category',
     header: 'Categoria',
     cell: ({ getValue }) => (
      <Badge variant="info">{getValue<string>()}</Badge>
     ),
   },
   {
    accessorKey: 'date',
     header: 'Data',
     cell: ({ getValue }) => formatDate(getValue<string>()),
   },
   {
    accessorKey: 'capacity',
     header: 'Capacidade',
     cell: ({ row }) => (
      <span className="text-sm">
        {row.original.registrations}/{row.original.capacity}
       </span>
     ),
   },
   {
    accessorKey: 'price',
     header: 'Preço',
     cell: ({ getValue }) => (
      <span className="text-sm font-medium">
        {getValue<number>() === 0 ? 'Gratuito' : formatCurrency(getValue<number>())}
       </span>
     ),
   },
   {
    accessorKey: 'is_active',
     header: 'Status',
     cell: ({ getValue }) => (
      <Badge variant={getValue<boolean>() ? 'success' : 'danger'}>
        {getValue<boolean>() ? 'Ativo' : 'Inativo'}
       </Badge>
     ),
   },
   {
   id: 'actions',
     header: 'Ações',
     cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Link
        href={`/dashboard/eventos/${row.original.id}/editar`}
          className="p-1 hover:bg-surface-muted rounded transition-colors"
         title="Editar"
        >
          <Pencil size={16} className="text-content-subtle" />
        </Link>
        <Link
        href={`/dashboard/eventos/${row.original.id}/inscricoes`}
          className="p-1 hover:bg-surface-muted rounded transition-colors"
         title="Ver Inscrições"
        >
          <Users size={16} className="text-content-subtle" />
        </Link>
        <Link
        href={`/dashboard/eventos/${row.original.id}/financeiro`}
          className="p-1 hover:bg-surface-muted rounded transition-colors"
         title="Financeiro"
        >
          <Euro size={16} className="text-content-subtle" />
        </Link>
        <button
        onClick={() => {
         setSelectedEvent(row.original.id);
         setShowDeleteDialog(true);
         }}
          className="p-1 hover:bg-red-50 rounded transition-colors"
         title="Eliminar"
        >
          <Trash2 size={16} className="text-red-600" />
        </button>
       </div>
     ),
   },
 ];

 return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Gestão de Eventos</h1>
         <p className="text-content-subtle mt-1">Gerir todos os eventos da plataforma</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Criar Evento
        </button>
      </div>

      <DataTable columns={columns} data={events} pageSize={10} />

      {/* Create Event Modal Placeholder */}
      <Modal
      isOpen={showCreateModal}
      onClose={() => setShowCreateModal(false)}
        title="Criar Novo Evento"
        size="lg"
      >
        <div className="text-center py-8">
          <p className="text-content-subtle mb-4">
            Formulário de criação de evento será implementado aqui.
          </p>
          <Link href="/dashboard/eventos/novo" className="btn-primary">
            Ir para Criação de Evento
          </Link>
        </div>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
      isOpen={showDeleteDialog}
      onClose={() => setShowDeleteDialog(false)}
      onConfirm={handleDelete}
        title="Eliminar Evento"
       message="Tem a certeza que deseja eliminar este evento? Esta ação não pode ser desfeita."
       confirmText="Eliminar"
       variant="danger"
      />
    </div>
  );
}
