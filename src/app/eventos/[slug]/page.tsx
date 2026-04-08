'use client';

import { useParams } from 'next/navigation';
import { Calendar, MapPin, Users, DollarSign, Share2, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import Link from 'next/link';

import { Modal } from '@/components/ui/Modal';
import { events, financial } from '@/lib/api';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { formatDate, formatCurrency, spotsRemaining } from '@/lib/utils';
import { toast } from 'sonner';
import type { Event, Sponsor } from '@/types';

export default function EventDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [event, setEvent] = useState<Event | null>(null);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const response = await events.getBySlug(slug);
        const eventData = (response as { data?: Event }).data ?? (response as unknown as Event);
        
        if (eventData) {
          setEvent(eventData);
          
          // Fetch sponsors for this event
          try {
            const sponsorsRes = await financial.sponsors.list(eventData.id);
            const sponsorsData = (sponsorsRes as { data?: Sponsor[] }).data ?? [];
            setSponsors(Array.isArray(sponsorsData) ? sponsorsData : []);
          } catch {
            // Sponsors might not be available
            setSponsors([]);
          }
        }
      } catch (error) {
        console.error('Error fetching event:', error);
        toast.error('Erro ao carregar evento');
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchEvent();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar evento...</span>
        </main>
        <PoweredByWebWorkX />
      </div>
    );
  }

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
            {event.image_url ? (
              <div className="relative aspect-video rounded-2xl overflow-hidden">
                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-gradient-to-br from-primary to-primary-dark">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Calendar size={64} className="text-white/50" />
                </div>
              </div>
            )}

            {/* Event Info */}
            <div className="card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Badge variant={event.is_active ? 'success' : 'default'} className="mb-2">
                    {event.is_active ? 'Ativo' : 'Inativo'}
                  </Badge>
                  <h1 className="text-3xl font-bold text-content">{event.title}</h1>
                </div>
                <button className="p-2 text-content-subtle hover:text-primary transition-colors">
                  <Share2 size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-light rounded-lg">
                    <Calendar className="text-primary" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-content-subtle">Data</p>
                    <p className="font-medium text-content">
                      {formatDate(event.date_start)}
                      {event.date_end !== event.date_start && (
                        <> - {formatDate(event.date_end)}</>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-light rounded-lg">
                    <MapPin className="text-primary" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-content-subtle">Local</p>
                    <p className="font-medium text-content">{event.location || 'Online'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-light rounded-lg">
                    <Users className="text-primary" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-content-subtle">Vagas</p>
                    <p className="font-medium text-content">
                      {spots} disponíveis de {event.capacity}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-light rounded-lg">
                    <DollarSign className="text-primary" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-content-subtle">Preço</p>
                    <p className="font-medium text-content">
                      {event.price > 0 ? formatCurrency(event.price) : 'Gratuito'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-lg font-semibold text-content mb-3">Sobre o Evento</h2>
                <p className="text-content-subtle whitespace-pre-wrap">{event.description}</p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Registration Card */}
            <div className="card sticky top-24">
              <div className="text-center mb-6">
                <p className="text-3xl font-bold text-content">
                  {event.price > 0 ? formatCurrency(event.price) : 'Gratuito'}
                </p>
                {event.price > 0 && <p className="text-content-subtle">por pessoa</p>}
              </div>

              {isFull ? (
                <button
                  onClick={() => setShowWaitlistModal(true)}
                  className="btn-secondary w-full"
                >
                  Entrar na Lista de Espera
                </button>
              ) : (
                <Link
                  href={`/eventos/${slug}/inscrever`}
                  className="btn-primary w-full block text-center"
                >
                  Inscrever-se
                </Link>
              )}

              <div className="mt-4 text-center">
                <p className="text-sm text-content-subtle">
                  {spots} vagas disponíveis
                </p>
              </div>
            </div>

            {/* Sponsors */}
            {sponsors.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-semibold text-content mb-4">Patrocinadores</h3>
                <div className="grid grid-cols-2 gap-4">
                  {sponsors.map((sponsor) => (
                    <div key={sponsor.id} className="flex items-center justify-center p-4 bg-surface-muted rounded-lg">
                      {(sponsor as { logo_url?: string }).logo_url ? (
                        <img
                          src={(sponsor as { logo_url?: string }).logo_url}
                          alt={sponsor.name}
                          className="max-h-12 object-contain"
                        />
                      ) : (
                        <span className="text-sm text-content-subtle">{sponsor.name}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <PoweredByWebWorkX />

      {/* Registration Modal */}
      <Modal
        isOpen={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}
        title="Inscrição"
      >
        <div className="text-center py-8">
          <p className="text-content-subtle mb-4">
            Clique no botão abaixo para se inscrever neste evento.
          </p>
          <Link
            href={`/eventos/${slug}/inscrever`}
            className="btn-primary"
          >
            Continuar para Inscrição
          </Link>
        </div>
      </Modal>

      {/* Waitlist Modal */}
      <Modal
        isOpen={showWaitlistModal}
        onClose={() => setShowWaitlistModal(false)}
        title="Lista de Espera"
      >
        <div className="text-center py-8">
          <p className="text-content-subtle mb-4">
            Este evento está completo. Entre na lista de espera para ser notificado quando houver vagas.
          </p>
          <Link
            href={`/eventos/${slug}/inscrever?waitlist=true`}
            className="btn-primary"
          >
            Entrar na Lista de Espera
          </Link>
        </div>
      </Modal>
    </div>
  );
}
