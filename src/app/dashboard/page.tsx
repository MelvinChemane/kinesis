'use client';

import { useEffect, useState } from 'react';
import { Calendar, Users, TrendingUp, DollarSign } from 'lucide-react';
import { StatsCard } from '@/components/ui/StatsCard';
import { mockRegistrationChartData, mockRevenueByEvent } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/utils';
import { dashboard as dashboardApi } from '@/lib/api';
import type { DashboardStats } from '@/types';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function DashboardHomePage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats()
      .then(res => {
        console.log('Dashboard stats response:', res);
        // Handle both wrapped (res.data) and unwrapped responses
        const data = res.data ?? res;
        setStats(data as DashboardStats);
      })
      .catch(err => {
        console.error('Dashboard stats error:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-content">Dashboard</h1>
          <p className="text-content-subtle mt-1">Visão geral do seu sistema de eventos</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card h-32 animate-pulse bg-surface-muted" />
          ))}
        </div>
      </div>
    );
  }
  
  if (!stats) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-content">Dashboard</h1>
          <p className="text-content-subtle mt-1">Visão geral do seu sistema de eventos</p>
        </div>
        <div className="card text-center py-12">
          <p className="text-content-subtle mb-4">Erro ao carregar dados do dashboard.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn-primary"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-content">Dashboard</h1>
        <p className="text-content-subtle mt-1">Visão geral do seu sistema de eventos</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Eventos"
          value={stats.total_events}
          icon={<Calendar size={24} />}
          trend={{ value: 12, label: 'vs mês anterior' }}
        />
        <StatsCard
          title="Total Inscrições"
          value={stats.total_registrations}
          icon={<Users size={24} />}
          trend={{ value: 8.5, label: 'vs mês anterior' }}
        />
        <StatsCard
          title="Inscrições Hoje"
          value={stats.today_registrations}
          icon={<TrendingUp size={24} />}
          trend={{ value: 15.2, label: 'vs ontem' }}
        />
        <StatsCard
          title="Receita Total"
          value={formatCurrency(stats.total_revenue)}
          icon={<DollarSign size={24} />}
          trend={{ value: 23.7, label: 'vs mês anterior' }}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Registration Trend */}
        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Tendência de Inscrições</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockRegistrationChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} />
              <Tooltip
               contentStyle={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px' }}
              />
              <Line type="monotone" dataKey="count" stroke="#1E40AF" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue by Event */}
        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Receita por Evento</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mockRevenueByEvent}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="event" stroke="#64748B" fontSize={12} tick={{ fontSize: 10 }} />
              <YAxis stroke="#64748B" fontSize={12} />
              <Tooltip
               contentStyle={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px' }}
              />
              <Bar dataKey="amount" fill="#1E40AF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Registrations & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Registrations */}
        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Inscrições Recentes</h2>
          <div className="space-y-3">
            {[1,2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-surface-muted rounded-xl">
                <div>
                  <p className="text-sm font-medium text-content">Participante {i}</p>
                  <p className="text-xs text-content-subtle">Evento Exemplo</p>
                </div>
                <span className="text-xs text-content-subtle">Há {i}h</span>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Próximos Eventos</h2>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-surface-muted rounded-xl">
                <div>
                  <p className="text-sm font-medium text-content">Evento {i}</p>
                  <p className="text-xs text-content-subtle">15/{i +3}/2026</p>
                </div>
                <span className="text-xs px-2 py-1 bg-primary-light text-primary rounded-full font-medium">
                  Em breve
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
