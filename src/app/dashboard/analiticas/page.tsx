'use client';

import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, Calendar, Loader2, DollarSign } from 'lucide-react';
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
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { dashboard, events } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import type { AnalyticsData, Event } from '@/types';

const COLORS = ['#1E40AF', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [eventList, setEventList] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch analytics and events in parallel
        const [analyticsRes, eventsRes] = await Promise.all([
          dashboard.analytics(dateRange),
          events.list()
        ]);
        
        const analyticsData = analyticsRes.data || analyticsRes;
        const eventsData = eventsRes.data || eventsRes;
        
        setAnalytics(analyticsData);
        setEventList(Array.isArray(eventsData) ? eventsData : eventsData?.items || []);
      } catch (error) {
        console.error('Error fetching analytics:', error);
        toast.error('Erro ao carregar analíticas');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateRange]);

  // Prepare chart data from API response
  const registrationChartData = analytics?.registrations_over_time?.map(item => ({
    name: new Date(item.date).toLocaleDateString('pt-PT', { month: 'short', day: 'numeric' }),
    value: item.count
  })) || [];

  const revenueChartData = analytics?.revenue_over_time?.map(item => ({
    name: new Date(item.date).toLocaleDateString('pt-PT', { month: 'short' }),
    value: item.amount
  })) || [];

  const categoryChartData = analytics?.events_by_category?.map(item => ({
    name: item.category,
    value: item.count
  })) || [];

  // Calculate stats from real data
  const totalUsers = eventList.reduce((sum, e) => sum + (e.registered_count || 0), 0);
  const activeEvents = eventList.filter(e => e.is_active).length;
  const totalRevenue = eventList.reduce((sum, e) => sum + ((e.registered_count || 0) * (e.price || 0)), 0);
  const avgRegistrationRate = eventList.length > 0 
    ? Math.round((totalUsers / eventList.reduce((sum, e) => sum + e.capacity, 0)) * 100)
    : 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-content">Analíticas</h1>
          <p className="text-content-subtle mt-1">Métricas e estatísticas do sistema</p>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar analíticas...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Analíticas</h1>
          <p className="text-content-subtle mt-1">Métricas e estatísticas do sistema</p>
        </div>
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="input-field w-auto"
        >
          <option value="7">Últimos 7 dias</option>
          <option value="30">Últimos 30 dias</option>
          <option value="90">Últimos 3 meses</option>
          <option value="365">Último ano</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-light rounded-lg">
              <Users className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Total Inscrições</p>
              <p className="text-2xl font-bold text-content">{totalUsers}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-success-light rounded-lg">
              <Calendar className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Eventos Ativos</p>
              <p className="text-2xl font-bold text-content">{activeEvents}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-warning-light rounded-lg">
              <TrendingUp className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Taxa de Ocupação</p>
              <p className="text-2xl font-bold text-content">{avgRegistrationRate}%</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-error-light rounded-lg">
              <DollarSign className="text-error" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Receita Total</p>
              <p className="text-2xl font-bold text-content">{formatCurrency(totalRevenue)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Inscrições ao Longo do Tempo</h2>
          {registrationChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={registrationChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#1E40AF" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-content-subtle">
              Sem dados disponíveis
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Receita ao Longo do Tempo</h2>
          {revenueChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" fill="#1E40AF" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-content-subtle">
              Sem dados disponíveis
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Eventos por Categoria</h2>
          {categoryChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-content-subtle">
              Sem dados disponíveis
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Resumo</h2>
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-content-subtle">Total de Eventos</span>
              <span className="font-medium text-content">{eventList.length}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-content-subtle">Média de inscrições por evento</span>
              <span className="font-medium text-content">
                {eventList.length > 0 ? Math.round(totalUsers / eventList.length) : 0}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-content-subtle">Capacidade total</span>
              <span className="font-medium text-content">
                {eventList.reduce((sum, e) => sum + e.capacity, 0)}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-content-subtle">Eventos gratuitos</span>
              <span className="font-medium text-content">
                {eventList.filter(e => e.price === 0).length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
