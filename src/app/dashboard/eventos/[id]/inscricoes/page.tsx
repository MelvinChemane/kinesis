'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Download, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { registrations } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { Registration } from '@/types';

export default function EventRegistrationsPage({ params }: { params: { id: string } }) {
  const [registrationList, setRegistrationList] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch registrations from API
  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        setLoading(true);
        const response = await registrations.listByEvent(params.id);
        console.log('Registrations API response:', response);
        
        // Handle both wrapped and unwrapped responses
        const regsData = response.data || response;
        const regsArray = Array.isArray(regsData) ? regsData : regsData?.items || [];
        
        setRegistrationList(regsArray);
      } catch (error) {
        console.error('Error fetching registrations:', error);
        toast.error('Erro ao carregar inscrições. Tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrations();
  }, [params.id]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <span className="badge badge-success">Confirmado</span>;
      case 'pending':
        return <span className="badge badge-warning">Pendente</span>;
      case 'cancelled':
        return <span className="badge badge-error">Cancelado</span>;
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  const stats = {
    total: registrationList.length,
    confirmed: registrationList.filter(r => r.status === 'confirmed').length,
    pending: registrationList.filter(r => r.status === 'pending').length,
    checkedIn: registrationList.filter(r => r.check_in_status === 'checked_in').length,
  };

  const handleExportCSV = () => {
    // Simple CSV export
    const headers = ['Nome', 'Email', 'Telefone', 'Estado', 'Check-in', 'Data'];
    const rows = registrationList.map(r => [
      r.name,
      r.email,
      r.phone,
      r.status,
      r.check_in_status === 'checked_in' ? 'Sim' : 'Não',
      new Date(r.created_at).toLocaleDateString('pt-PT'),
    ]);
    
    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `inscricoes-evento-${params.id}.csv`;
    link.click();
    
    toast.success('CSV exportado com sucesso!');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href={`/dashboard/eventos/${params.id}`} className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
            <ArrowLeft size={24} className="text-content-subtle" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-content">Inscrições do Evento</h1>
          </div>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar inscrições...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/dashboard/eventos/${params.id}`} className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
          <ArrowLeft size={24} className="text-content-subtle" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-content">Inscrições do Evento</h1>
          <p className="text-content-subtle mt-1">Gerencie as inscrições para este evento</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <p className="text-sm text-content-subtle">Total Inscrições</p>
          <p className="text-2xl font-bold text-content">{stats.total}</p>
        </div>
        <div className="card">
          <p className="text-sm text-content-subtle">Confirmadas</p>
          <p className="text-2xl font-bold text-success">{stats.confirmed}</p>
        </div>
        <div className="card">
          <p className="text-sm text-content-subtle">Pendentes</p>
          <p className="text-2xl font-bold text-warning">{stats.pending}</p>
        </div>
        <div className="card">
          <p className="text-sm text-content-subtle">Check-ins</p>
          <p className="text-2xl font-bold text-primary">{stats.checkedIn}</p>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-content">Lista de Inscrições</h2>
          <button 
            onClick={handleExportCSV}
            className="btn-outline flex items-center gap-2"
            disabled={registrationList.length === 0}
          >
            <Download size={18} />
            Exportar CSV
          </button>
        </div>

        {registrationList.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-content-subtle">Nenhuma inscrição encontrada para este evento.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-content">Nome</th>
                  <th className="text-left py-3 px-4 font-semibold text-content">Email</th>
                  <th className="text-left py-3 px-4 font-semibold text-content">Telefone</th>
                  <th className="text-left py-3 px-4 font-semibold text-content">Estado</th>
                  <th className="text-left py-3 px-4 font-semibold text-content">Check-in</th>
                  <th className="text-left py-3 px-4 font-semibold text-content">Data</th>
                </tr>
              </thead>
              <tbody>
                {registrationList.map((reg) => (
                  <tr key={reg.id} className="border-b border-border last:border-0">
                    <td className="py-3 px-4 font-medium text-content">{reg.name}</td>
                    <td className="py-3 px-4 text-content-subtle">{reg.email}</td>
                    <td className="py-3 px-4 text-content-subtle">{reg.phone}</td>
                    <td className="py-3 px-4">{getStatusBadge(reg.status)}</td>
                    <td className="py-3 px-4">
                      {reg.check_in_status === 'checked_in' ? (
                        <CheckCircle size={20} className="text-success" />
                      ) : (
                        <XCircle size={20} className="text-content-subtle" />
                      )}
                    </td>
                    <td className="py-3 px-4 text-content-subtle">
                      {formatDate(reg.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
