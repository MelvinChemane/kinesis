'use client';

import { useState } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { Users, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { mockCheckInStats, mockRegistrations } from '@/lib/mock-data';
import { formatDateTime } from '@/lib/utils';
import { StatsCard } from '@/components/ui/StatsCard';
import { Badge } from '@/components/ui/Badge';

export default function CheckInPage() {
  const [scanResult, setScanResult] = useState<'success' | 'error' | null>(null);
  const [participantName, setParticipantName] = useState('');
  const [manualSearch, setManualSearch] = useState('');
  const [searchResults, setSearchResults] = useState<typeof mockRegistrations>([]);
  const [activeTab, setActiveTab] = useState<'scanner' | 'manual'>('scanner');

  // Mock stats
  const stats = mockCheckInStats;

  const handleScan = async (data: string | null) => {
    if (!data) return;
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    // Mock success
   setScanResult('success');
   setParticipantName('João Silva');
    toast.success(`Bem-vindo(a), João Silva!`);
    
   setTimeout(() => {
     setScanResult(null);
     setParticipantName('');
    }, 3000);
  };

  const handleError = () => {
   setScanResult('error');
    toast.error('Erro ao ler QR code');
   setTimeout(() => setScanResult(null), 3000);
  };

  const handleManualSearch = () => {
    if (!manualSearch.trim()) return;
    
    // Mock search
   const results = mockRegistrations.filter(
      (r) =>
        r.name.toLowerCase().includes(manualSearch.toLowerCase()) ||
       r.email.toLowerCase().includes(manualSearch.toLowerCase())
    );
   setSearchResults(results);
  };

  const handleManualCheckIn = () => {
   toast.success('Check-in realizado com sucesso!');
  };

 return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-content">Check-In</h1>
        <p className="text-content-subtle mt-1">Sistema de check-in para participantes</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard
          title="Total Inscritos"
        value={stats.total}
        icon={<Users size={24} />}
        />
        <StatsCard
          title="Check-ins Feitos"
        value={stats.checked_in}
        icon={<CheckCircle size={24} />}
        />
        <StatsCard
          title="Pendentes"
        value={stats.pending}
        icon={<XCircle size={24} />}
        />
        <StatsCard
          title="Taxa de Presença"
        value={`${stats.attendance_rate}%`}
        icon={<TrendingUp size={24} />}
        />
      </div>

      {/* Main Check-in Interface */}
      <div className="card">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border pb-2">
          <button
          onClick={() => setActiveTab('scanner')}
           className={`px-4 py-2 rounded-xl font-medium transition-colors ${
             activeTab === 'scanner' ? 'bg-primary-light text-primary' : 'text-content-subtle hover:bg-surface-muted'
            }`}
          >
            Leitor QR Code
          </button>
          <button
          onClick={() => setActiveTab('manual')}
           className={`px-4 py-2 rounded-xl font-medium transition-colors ${
             activeTab === 'manual' ? 'bg-primary-light text-primary' : 'text-content-subtle hover:bg-surface-muted'
            }`}
          >
            Busca Manual
          </button>
        </div>

        {activeTab === 'scanner' && (
          <div className="max-w-md mx-auto">
            <div className="relative">
              <Scanner
            onScan={(result) => handleScan(result?.[0]?.rawValue || null)}
            onError={handleError}
                scanDelay={500}
           classNames={{ scanner: 'rounded-xl overflow-hidden border border-border' }}
              />
              
              {scanResult === 'success' && (
                <div className="absolute inset-0 bg-green-500/90 flex items-center justify-center rounded-xl">
                  <div className="text-center text-white">
                    <CheckCircle size={64} className="mx-auto mb-2" />
                    <p className="text-xl font-semibold">{participantName}</p>
                    <p className="text-sm">Bem-vindo(a)!</p>
                  </div>
                </div>
              )}
              
              {scanResult === 'error' && (
                <div className="absolute inset-0 bg-red-500/90 flex items-center justify-center rounded-xl">
                  <div className="text-center text-white">
                    <XCircle size={64} className="mx-auto mb-2" />
                    <p className="text-lg font-semibold">Erro no check-in</p>
                  </div>
                </div>
              )}
            </div>

            <p className="text-center text-sm text-content-subtle mt-4">
             Aponte a câmera para o QR code do participante
            </p>
          </div>
        )}

        {activeTab === 'manual' && (
          <div className="max-w-2xl">
            <div className="flex gap-2 mb-4">
              <input
              type="text"
                placeholder="Buscar por nome, email ou telefone..."
              value={manualSearch}
              onChange={(e) => setManualSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
               className="input-field flex-1"
              />
              <button onClick={handleManualSearch} className="btn-primary">
                Buscar
              </button>
            </div>

            {searchResults.length > 0 && (
              <div className="space-y-2">
                {searchResults.map((result) => (
                  <div key={result.id} className="flex items-center justify-between p-4 bg-surface-muted rounded-xl">
                    <div>
                      <p className="font-medium text-content">{result.name}</p>
                      <p className="text-sm text-content-subtle">{result.email}</p>
                      <p className="text-xs text-content-subtle mt-1">
                       Status: {result.check_in_status === 'checked_in' ? 'Check-in feito' : 'Pendente'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={result.check_in_status === 'checked_in' ? 'success' : 'warning'}>
                        {result.check_in_status === 'checked_in' ? 'Feito' : 'Pendente'}
                      </Badge>
                      <button
                      onClick={handleManualCheckIn}
                       disabled={result.check_in_status === 'checked_in'}
                       className={`btn-primary text-sm ${
                        result.check_in_status === 'checked_in' ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        {result.check_in_status === 'checked_in' ? 'Feito' : 'Fazer Check-in'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {searchResults.length === 0 && manualSearch.length > 0 && (
              <p className="text-center text-content-subtle py-8">
                Nenhum participante encontrado. Tente buscar novamente.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Recent Check-ins */}
      <div className="card">
        <h2 className="text-lg font-semibold text-content mb-4">Check-ins Recentes</h2>
        <div className="space-y-2">
          {mockRegistrations.slice(0, 5).map((reg) => (
            <div key={reg.id} className="flex items-center justify-between p-3 bg-surface-muted rounded-xl">
              <div>
                <p className="text-sm font-medium text-content">{reg.name}</p>
                <p className="text-xs text-content-subtle">{formatDateTime(reg.created_at)}</p>
              </div>
              <Badge variant={reg.check_in_status === 'checked_in' ? 'success' : 'warning'}>
                {reg.check_in_status === 'checked_in' ? 'Check-in feito' : 'Pendente'}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const TrendingUp = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);
