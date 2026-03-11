import Link from 'next/link';
import { Calendar, MapPin, Users } from 'lucide-react';
import type { Event } from '@/types';
import { Badge } from './Badge';
import { formatDate, formatCurrency, spotsRemaining } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface EventCardProps {
  event: Event;
  variant?: 'grid' | 'list';
}

export function EventCard({ event, variant = 'grid' }: EventCardProps) {
  const spots = spotsRemaining(event.capacity, event.registered_count);
  const isFull = spots === 0;

  if (variant === 'list') {
   return (
      <div className="card flex flex-col sm:flex-row gap-4 hover:shadow-md transition-shadow">
        <div className="w-full sm:w-48 h-32 bg-surface-muted rounded-lg flex-shrink-0" />
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-semibold text-content">{event.title}</h3>
              <Badge variant={isFull ? 'danger' : spots < 20 ? 'warning' : 'success'}>
                {isFull ? 'Esgotado' : spots < 20 ? `${spots} lugares` : 'Disponível'}
              </Badge>
            </div>
            <p className="text-sm text-content-subtle mt-1 line-clamp-2">{event.description}</p>
          </div>
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-4 text-xs text-content-subtle">
              <span className="flex items-center gap-1">
                <Calendar size={14} />
                {formatDate(event.date_start)}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={14} />
                {event.location}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-lg font-semibold text-primary">
                {event.price === 0 ? 'Gratuito' : formatCurrency(event.price)}
              </span>
              <Link href={`/eventos/${event.slug}`} className="btn-primary text-sm">
                Ver Detalhes
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden hover:shadow-md transition-shadow">
      <div className="aspect-video bg-surface-muted relative">
        <div className="absolute top-2 right-2">
          <Badge variant={isFull ? 'danger' : spots < 20 ? 'warning' : 'success'}>
            {isFull ? 'Esgotado' : `${spots} lugares`}
          </Badge>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="info">{event.category}</Badge>
        </div>
        <h3 className="text-lg font-semibold text-content mb-2">{event.title}</h3>
        <div className="space-y-1 text-sm text-content-subtle mb-3">
          <div className="flex items-center gap-2">
            <Calendar size={14} />
            {formatDate(event.date_start)}
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={14} />
            {event.location}
          </div>
          <div className="flex items-center gap-2">
            <Users size={14} />
            {event.registered_count}/{event.capacity} inscritos
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-primary">
            {event.price === 0 ? 'Gratuito' : formatCurrency(event.price)}
          </span>
          <Link
           href={`/eventos/${event.slug}`}
            className={cn(
              'text-sm font-medium',
             isFull ? 'btn-outline' : 'btn-primary'
            )}
          >
            {isFull ? 'Lista de Espera' : 'Inscrever-se'}
          </Link>
        </div>
      </div>
    </div>
  );
}
