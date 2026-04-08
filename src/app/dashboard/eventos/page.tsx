'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2, Loader2, MoreVertical, Edit, Eye, BarChart3 } from 'lucide-react';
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
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
  try {
    setLoading(true);
    const response = await events.listAll();
    console.log('Events API response:', response);

    const eventsArray = response.events || [];

    const mappedEvents: EventTableItem[] = eventsArray.map((e: Event) => ({
      id: e.id,
      title: e.title,
      category: e.category,
      date: e.date_start || e.start_date,
      capacity: e.capacity || e.max_capacity,
      registrations: e.registered_count || e.registration_count || 0,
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
      cell: ({ row }) => {
        const isOpen = openMenuId === row.original.id;
        
        return (
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenuId(isOpen ? null : row.original.id);
              }}
              className="p-2 hover:bg-surface-muted rounded-lg transition-colors"
            >
              <MoreVertical size={18} className="text-content-subtle" />
            </button>
            
            {isOpen && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setOpenMenuId(null)}
                />
                <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-border z-20 py-1">
                  <Link
                    href={`/dashboard/eventos/${row.original.id}/editar`}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-content hover:bg-surface-muted transition-colors"
                    onClick={() => setOpenMenuId(null)}
                  >
                    <Edit size={16} />
                    Editar
                  </Link>
                  <Link
                    href={`/dashboard/eventos/${row.original.id}/inscricoes`}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-content hover:bg-surface-muted transition-colors"
                    onClick={() => setOpenMenuId(null)}
                  >
                    <Eye size={16} />
                    Ver Inscrições
                  </Link>
                  <Link
                    href={`/dashboard/eventos/${row.original.id}/financeiro`}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-content hover:bg-surface-muted transition-colors"
                    onClick={() => setOpenMenuId(null)}
                  >
                    <BarChart3 size={16} />
                    Financeiro
                  </Link>
                  <div className="border-t border-border my-1" />
                  <button
                    onClick={() => {
                      setSelectedEvent(row.original.id);
                      setShowDeleteDialog(true);
                      setOpenMenuId(null);
                    }}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full transition-colors"
                  >
                    <Trash2 size={16} />
                    Eliminar
                  </button>
                </div>
              </>
            )}
          </div>
        );
      },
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
      />
    </div>
  );
}
