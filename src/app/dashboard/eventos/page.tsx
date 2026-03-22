'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Users, DollarSign, Trash2, Loader2 } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { events } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import type { Event } from '@/types';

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
  const [eventList, setEventList] = useState<EventTableItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await events.list();
        console.log('Events API response:', response);
        
        // Handle both wrapped (response.data) and unwrapped responses
        const eventsData = response.data || response;
        const eventsArray = Array.isArray(eventsData) ? eventsData : eventsData?.items || [];
        
        const mappedEvents: EventTableItem[] = eventsArray.map((e: Event) => ({
          id: e.id,
          title: e.title,
          category: e.category,
          date: e.date_start,
          capacity: e.capacity,
          registrations: e.registered_count || 0,
          price: e.price,
          is_active: e.is_active,
        }));
        
        setEventList(mappedEvents);
      } catch (error) {
        console.error('Error fetching events:', error);
        toast.error('Erro ao carregar eventos. Tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const handleDelete = async () => {
    if (!selectedEvent) return;
    
    try {
      setDeleting(true);
      await events.delete(selectedEvent);
      toast.success('Evento eliminado com sucesso!');
      // Remove from local state
      setEventList(prev => prev.filter(e => e.id !== selectedEvent));
      setSelectedEvent(null);
      setShowDeleteDialog(false);
    } catch (error) {
      console.error('Error deleting event:', error);
      toast.error('Erro ao eliminar evento. Tente novamente.');
    } finally {
      setDeleting(false);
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
            <DollarSign size={16} className="text-content-subtle" />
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-content">Gestão de Eventos</h1>
            <p className="text-content-subtle mt-1">Gerir todos os eventos da plataforma</p>
          </div>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar eventos...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Gestão de Eventos</h1>
          <p className="text-content-subtle mt-1">Gerir todos os eventos da plataforma</p>
        </div>
        <Link href="/dashboard/eventos/novo" className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Criar Evento
        </Link>
      </div>

      <DataTable columns={columns} data={eventList} pageSize={10} />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Eliminar Evento"
        message="Tem a certeza que deseja eliminar este evento? Esta ação não pode ser desfeita."
        confirmText={deleting ? 'A eliminar...' : 'Eliminar'}
        variant="danger"
        confirmDisabled={deleting}
      />
    </div>
  );
}
