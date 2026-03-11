'use client';

import { useParams, useRouter } from 'next/navigation';
import { Calendar, MapPin, Users, Euro, Share2 } from 'lucide-react';
import { useState } from 'react';
import { QRCodeDisplay } from '@/components/ui/QRCodeDisplay';
import { Modal } from '@/components/ui/Modal';
import { mockEvents, mockSponsors } from '@/lib/mock-data';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { formatDate, formatCurrency, spotsRemaining } from '@/lib/utils';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);

  const event = mockEvents.find((e) => e.slug === slug);
  const sponsors = mockSponsors.filter((s) => s.display_on_event);

  if (!event) {
  return (
      <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
        <PublicNavbar />
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-content-subtle">Evento não encontrado.</p>
        </main>
        <PoweredByWebWorkX />
      </div>
    );
  }

  const spots = spotsRemaining(event.capacity, event.registered_count);
  const isFull = spots === 0;

  return (
    <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
      <PublicNavbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Breadcrumb items={[
          { label: 'Eventos', href: '/eventos' },
          { label: event.title }
        ]} />

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Image */}
            <div className="aspect-video bg-surface-muted rounded-xl" />

            <div className="card">
              <div className="flex items-start justify-between gap-4 mb-4">
                <Badge variant="info">{event.category}</Badge>
                <button className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
                  <Share2 size={20} className="text-content-subtle" />
                </button>
              </div>

              <h1 className="text-3xl font-bold text-content mb-4">{event.title}</h1>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3 p-3 bg-surface-muted rounded-xl">
                  <Calendar className="text-primary" size={20} />
                  <div>
                    <p className="text-xs text-content-subtle">Data</p>
                    <p className="text-sm font-medium text-content">{formatDate(event.date_start)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-surface-muted rounded-xl">
                  <MapPin className="text-primary" size={20} />
                  <div>
                    <p className="text-xs text-content-subtle">Local</p>
                    <p className="text-sm font-medium text-content">{event.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-surface-muted rounded-xl">
                  <Users className="text-primary" size={20} />
                  <div>
                    <p className="text-xs text-content-subtle">Capacidade</p>
                    <p className="text-sm font-medium text-content">{event.registered_count}/{event.capacity}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-surface-muted rounded-xl">
                  <Euro className="text-primary" size={20} />
                  <div>
                    <p className="text-xs text-content-subtle">Preço</p>
                    <p className="text-sm font-medium text-content">{event.price === 0 ? 'Gratuito' : formatCurrency(event.price)}</p>
                  </div>
                </div>
              </div>

              <div className="prose max-w-none">
                <h2 className="text-xl font-semibold text-content mb-3">Descrição</h2>
                <p className="text-content-subtle whitespace-pre-line">{event.description}</p>
              </div>
            </div>

            {/* Sponsors */}
            {sponsors.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-semibold text-content mb-4">Patrocinadores</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {sponsors.map((sponsor) => (
                    <div key={sponsor.id} className="text-center p-4 bg-surface-muted rounded-xl">
                      <p className="font-semibold text-content">{sponsor.name}</p>
                      <p className="text-xs text-content-subtle mt-1 capitalize">{sponsor.tier}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card sticky top-24">
              <div className="mb-4">
                <p className="text-sm text-content-subtle mb-1">
                  {isFull ? 'Esgotado' : `${spots} lugares disponíveis`}
                </p>
                <p className="text-3xl font-bold text-primary">
                  {event.price === 0 ? 'Gratuito' : formatCurrency(event.price)}
                </p>
              </div>

              {isFull ? (
                <button
                onClick={() => setShowWaitlistModal(true)}
                  className="w-full btn-outline mb-3"
                >
                  Entrar na Lista de Espera
                </button>
              ) : (
                <button
                onClick={() => setShowRegistrationModal(true)}
                  className="w-full btn-primary mb-3"
                >
                  Inscrever-se Agora
                </button>
              )}

              <div className="pt-4 border-t border-border space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-content-subtle">Status</span>
                  <Badge variant={isFull ? 'danger' : spots < 20 ? 'warning' : 'success'}>
                    {isFull ? 'Esgotado' : 'Disponível'}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Modal
      isOpen={showRegistrationModal}
      onClose={() => setShowRegistrationModal(false)}
        title="Inscrição no Evento"
        size="lg"
      >
        <div className="text-center py-8">
          <p className="text-content-subtle mb-4">
            Formulário de inscrição será implementado aqui.
          </p>
          <button
          onClick={() => router.push(`/eventos/${event.slug}/inscrever`)}
            className="btn-primary"
          >
            Ir para Inscrição
          </button>
        </div>
      </Modal>

      <Modal
      isOpen={showWaitlistModal}
      onClose={() => setShowWaitlistModal(false)}
        title="Lista de Espera"
        size="sm"
      >
        <div className="text-center py-8">
          <p className="text-content-subtle mb-4">
            Formulário da lista de espera será implementado aqui.
          </p>
          <button
          onClick={() => router.push(`/lista-de-espera/${event.id}`)}
            className="btn-primary"
          >
            Entrar na Lista de Espera
          </button>
        </div>
      </Modal>

      <PoweredByWebWorkX />
    </div>
  );
}
