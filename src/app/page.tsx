'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Filter, Mail } from 'lucide-react';
import { EventCard } from '@/components/ui/EventCard';
import { mockEvents } from '@/lib/mock-data';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = ['all', ...Array.from(new Set(mockEvents.map((e) => e.category)))];

  const filteredEvents = mockEvents.filter((event) => {
   const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
   const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;
   return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
      <PublicNavbar />
      
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary to-blue-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4">Kinesis</h1>
          <p className="text-xl text-blue-100 mb-8">
           A sua plataforma de gestão de eventos moderna e intuitiva
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/eventos" className="btn-outline bg-white text-primary border-white hover:bg-blue-50">
              Explorar Eventos
            </Link>
            <Link href="/registar" className="btn-primary bg-white text-primary hover:bg-blue-50">
              Começar Agora
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold text-content mb-6">Eventos em Destaque</h2>
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" size={20} />
            <input
              type="text"
              placeholder="Pesquisar eventos..."
              value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" size={20} />
            <select
              value={selectedCategory}
             onChange={(e) => setSelectedCategory(e.target.value)}
              className="input-field pl-10 pr-8 appearance-none cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'Todas as categorias' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <p className="text-content-subtle">Nenhum evento encontrado.</p>
          </div>
        )}
      </section>

      {/* Newsletter */}
      <section className="bg-primary-light py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <Mail className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-content mb-2">
              Subscreva a nossa newsletter
            </h2>
            <p className="text-content-subtle mb-6">
              Receba atualizações sobre novos eventos e novidades.
            </p>
            <form className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="O seu email"
                className="input-field flex-1"
              />
              <button type="submit" className="btn-primary">
                Subscrever
              </button>
            </form>
          </div>
        </div>
      </section>

      <PublicFooter />
      <PoweredByWebWorkX />
    </div>
  );
}
