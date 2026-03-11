'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Grid, List } from 'lucide-react';
import { EventCard } from '@/components/ui/EventCard';
import { mockEvents } from '@/lib/mock-data';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { cn } from '@/lib/utils';

export default function EventsPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const categories = ['all', ...Array.from(new Set(mockEvents.map((e) => e.category)))];

  const filteredEvents = mockEvents.filter((event) => {
  const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
  const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;
  return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
      <PublicNavbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-3xl font-bold text-content mb-6">Todos os Eventos</h1>

        {/* Filters & View Toggle */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8 items-start lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" size={20} />
              <input
               type="text"
                placeholder="Pesquisar eventos..."
               value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <select
             value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'Todas as categorias' : cat}
                </option>
              ))}
            </select>
            <select
             value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
              className="input-field"
            >
              <option value="all">Qualquer data</option>
              <option value="today">Hoje</option>
              <option value="week">Esta semana</option>
              <option value="month">Este mês</option>
            </select>
          </div>

          <div className="flex items-center gap-2 border border-border rounded-xl p-1 bg-white">
            <button
            onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 rounded-lg transition-colors',
                viewMode === 'grid' ? 'bg-primary-light text-primary' : 'text-content-subtle hover:bg-surface-muted'
              )}
            >
              <Grid size={20} />
            </button>
            <button
            onClick={() => setViewMode('list')}
              className={cn(
                'p-2 rounded-lg transition-colors',
                viewMode === 'list' ? 'bg-primary-light text-primary' : 'text-content-subtle hover:bg-surface-muted'
              )}
            >
              <List size={20} />
            </button>
          </div>
        </div>

        {/* Events */}
        <div
         className={cn(
           'gap-6',
           viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'space-y-4'
         )}
        >
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} variant={viewMode} />
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <p className="text-content-subtle">Nenhum evento encontrado.</p>
          </div>
        )}
      </main>

      <PublicFooter />
      <PoweredByWebWorkX />
    </div>
  );
}
