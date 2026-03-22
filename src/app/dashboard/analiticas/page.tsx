'use client';

import { BarChart3, TrendingUp, Users, Calendar } from 'lucide-react';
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

const registrationData = [
  { name: 'Jan', value: 400 },
  { name: 'Fev', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Abr', value: 800 },
  { name: 'Mai', value: 500 },
  { name: 'Jun', value: 900 },
];

const revenueData = [
  { name: 'Evento A', value: 4500 },
  { name: 'Evento B', value: 3200 },
  { name: 'Evento C', value: 2800 },
  { name: 'Evento D', value: 1900 },
];

const categoryData = [
  { name: 'Conferências', value: 35 },
  { name: 'Workshops', value: 25 },
  { name: 'Networking', value: 20 },
  { name: 'Outros', value: 20 },
];

const COLORS = ['#1E40AF', '#3B82F6', '#60A5FA', '#93C5FD'];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-content">Analíticas</h1>
        <p className="text-content-subtle mt-1">Métricas e estatísticas do sistema</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-light rounded-lg">
              <Users className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Total Utilizadores</p>
              <p className="text-2xl font-bold text-content">1,234</p>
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
              <p className="text-2xl font-bold text-content">45</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-warning-light rounded-lg">
              <TrendingUp className="text-warning" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Taxa de Conversão</p>
              <p className="text-2xl font-bold text-content">68.5%</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-error-light rounded-lg">
              <BarChart3 className="text-error" size={24} />
            </div>
            <div>
              <p className="text-sm text-content-subtle">Receita Total</p>
              <p className="text-2xl font-bold text-content">€45.2k</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Inscrições por Mês</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={registrationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" stroke="#64748B" />
              <YAxis stroke="#64748B" />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#1E40AF" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Receita por Evento</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" stroke="#64748B" />
              <YAxis stroke="#64748B" />
              <Tooltip />
              <Bar dataKey="value" fill="#1E40AF" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Eventos por Categoria</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-content mb-4">Resumo</h2>
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-content-subtle">Média de inscrições por evento</span>
              <span className="font-medium text-content">42</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-content-subtle">Taxa de presença</span>
              <span className="font-medium text-content">78%</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-content-subtle">Novos utilizadores este mês</span>
              <span className="font-medium text-content">156</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-content-subtle">Tempo médio de sessão</span>
              <span className="font-medium text-content">8m 32s</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
