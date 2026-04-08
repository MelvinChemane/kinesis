'use client';

import { useEffect, useState } from 'react';

import { Search, Grid, List, Loader2 } from 'lucide-react';
import { EventCard } from '@/components/ui/EventCard';
import { events } from '@/lib/api';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { Event } from '@/types';

export default function EventsPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [eventList, setEventList] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await events.list();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const eventsData = (response as { data?: unknown }).data ?? response;
        const eventsArray = Array.isArray(eventsData) ? eventsData : [] as Event[];
        // Filter only active and future events
        const now = new Date();
        const activeEvents = eventsArray.filter((e: Event) => 
          e.is_active && new Date(e.date_end) >= now
        );
        setEventList(activeEvents);
      } catch (error) {
        console.error('Error fetching events:', error);
        toast.error('Erro ao carregar eventos');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Get unique categories from events
  const categories = ['all', ...Array.from(new Set(eventList.map((e) => e.category)))];

  const filteredEvents = eventList.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;
    
    // Date filtering
    let matchesDate = true;
    const eventDate = new Date(event.date_start);
    const now = new Date();
    if (dateFilter === 'today') {
      matchesDate = eventDate.toDateString() === now.toDateString();
    } else if (dateFilter === 'week') {
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      matchesDate = eventDate >= now && eventDate <= weekFromNow;
    } else if (dateFilter === 'month') {
      const monthFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      matchesDate = eventDate >= now && eventDate <= monthFromNow;
    }
    
    return matchesSearch && matchesCategory && matchesDate;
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

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-primary" size={32} />
            <span className="ml-3 text-content-subtle">A carregar eventos...</span>
          </div>
        )}

        {/* Events */}
        {!loading && (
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
        )}

        {!loading && filteredEvents.length === 0 && (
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
