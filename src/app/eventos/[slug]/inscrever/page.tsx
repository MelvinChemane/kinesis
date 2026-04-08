'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Loader2, CheckCircle } from 'lucide-react';
import { Stepper } from '@/components/ui/Stepper';
import { Modal } from '@/components/ui/Modal';
import { QRCodeDisplay } from '@/components/ui/QRCodeDisplay';
import { events, registrations, questionnaires, waitlist } from '@/lib/api';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { formatCurrency } from '@/lib/utils';
import type { Event, Questionnaire, CustomField } from '@/types';

const personalInfoSchema = z.object({
  name: z.string().min(2, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  phone: z.string().min(9, 'Telefone inválido'),
});

type PersonalInfoFormData = z.infer<typeof personalInfoSchema>;

export default function EventRegistrationPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _slug = slug;
  const isWaitlist = searchParams.get('waitlist') === 'true';
  
  const [event, setEvent] = useState<Event | null>(null);
  const [questionnaireList, setQuestionnaireList] = useState<Questionnaire[]>([]);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [, setRegistrationComplete] = useState(false);
  const [registrationId, setRegistrationId] = useState<string>('');
  const [formData, setFormData] = useState<{
    personal: PersonalInfoFormData | null;
    custom: Record<string, string>;
    questionnaire: Record<string, string>;
  }>({
    personal: null,
    custom: {},
    questionnaire: {}
  });

  const steps = isWaitlist 
    ? ['Dados Pessoais', 'Confirmação']
    : ['Dados Pessoais', 'Campos Personalizados', 'Questionário', 'Confirmação'];

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<PersonalInfoFormData>({
    resolver: zodResolver(personalInfoSchema),
  });

  // Fetch event data
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const response = await events.getBySlug(slug);
        const eventData = (response as { data?: Event }).data ?? (response as unknown as Event);
        
        if (eventData) {
          setEvent(eventData);
          
          // Fetch questionnaires and custom fields
          try {
            const [qResponse, cfResponse] = await Promise.all([
              questionnaires.listByEvent(eventData.id),
              events.getCustomFields(eventData.id)
            ]);
            
            const qData = (qResponse as { data?: Questionnaire[] }).data ?? [];
            const cfData = (cfResponse as { data?: CustomField[] }).data ?? [];
            
            setQuestionnaireList(Array.isArray(qData) ? qData : []);
            setCustomFields(Array.isArray(cfData) ? cfData : []);
          } catch {
            // Ignore errors for optional data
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

  const onSubmitPersonal = async (data: PersonalInfoFormData) => {
    setFormData(prev => ({ ...prev, personal: data }));
    
    if (isWaitlist || (customFields.length === 0 && questionnaireList.length === 0)) {
      // Skip to confirmation for waitlist or if no additional fields
      await submitRegistration(data);
    } else if (customFields.length === 0) {
      setCurrentStep(2); // Skip to questionnaire
    } else {
      setCurrentStep(1);
    }
  };

  const submitRegistration = async (personalData: PersonalInfoFormData) => {
    try {
      if (!event) return;

      if (isWaitlist) {
        // Join waitlist
        await waitlist.join({
          event_id: event.id,
          name: personalData.name,
          email: personalData.email,
          phone: personalData.phone,
          group_size: 1
        });
        toast.success('Adicionado à lista de espera!');
      } else {
        // Register for event
        const response = await registrations.create({
          event_id: event.id,
          name: personalData.name,
          email: personalData.email,
          phone: personalData.phone,
          custom_fields: formData.custom,
          questionnaire_responses: formData.questionnaire
        });
        
        const regData = (response as { data?: { id: string } }).data ?? (response as { id: string });
        if (regData && 'id' in regData) {
          setRegistrationId(regData.id);
        }
        toast.success('Inscrição realizada com sucesso!');
      }
      
      setRegistrationComplete(true);
      setShowConfirmation(true);
    } catch (error) {
      console.error('Error submitting registration:', error);
      toast.error('Erro ao realizar inscrição');
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-content mb-4">Dados Pessoais</h2>
            
            <div>
              <label className="label">Nome Completo</label>
              <input
                {...register('name')}
                type="text"
                className="input-field"
                placeholder="Seu nome completo"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="label">Email</label>
              <input
                {...register('email')}
                type="email"
                className="input-field"
                placeholder="seu@email.com"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="label">Telefone</label>
              <input
                {...register('phone')}
                type="tel"
                className="input-field"
                placeholder="+258 84 123 4567"
              />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
              )}
            </div>

            <button
              onClick={handleSubmit(onSubmitPersonal)}
              disabled={isSubmitting}
              className="btn-primary w-full mt-6"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  A processar...
                </>
              ) : (
                'Continuar'
              )}
            </button>
          </div>
        );

      case 1:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-content mb-4">Campos Personalizados</h2>
            
            {customFields.map((field) => (
              <div key={field.id}>
                <label className="label">{field.label}</label>
                {field.type === 'select' ? (
                  <select
                    className="input-field"
                    value={formData.custom[field.id] || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      custom: { ...prev.custom, [field.id]: e.target.value }
                    }))}
                  >
                    <option value="">Selecione...</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    className="input-field"
                    rows={3}
                    value={formData.custom[field.id] || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      custom: { ...prev.custom, [field.id]: e.target.value }
                    }))}
                    placeholder={field.placeholder}
                  />
                ) : (
                  <input
                    type={field.type}
                    className="input-field"
                    value={formData.custom[field.id] || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      custom: { ...prev.custom, [field.id]: e.target.value }
                    }))}
                    placeholder={field.placeholder}
                  />
                )}
                {field.required && !formData.custom[field.id] && (
                  <p className="text-red-500 text-sm mt-1">Campo obrigatório</p>
                )}
              </div>
            ))}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setCurrentStep(0)}
                className="btn-secondary flex-1"
              >
                Voltar
              </button>
              <button
                onClick={() => questionnaireList.length > 0 ? setCurrentStep(2) : submitRegistration(formData.personal!)}
                disabled={isSubmitting}
                className="btn-primary flex-1"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin mr-2" />
                    A processar...
                  </>
                ) : (
                  'Continuar'
                )}
              </button>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-content mb-4">Questionário</h2>
            
            {questionnaireList.map((q) => (
              <div key={q.id} className="space-y-4">
                <h3 className="font-medium text-content">{q.name}</h3>
                {q.questions?.map((question, idx) => (
                  <div key={idx}>
                    <label className="label">{question.text}</label>
                    {question.type === 'text' ? (
                      <input
                        type="text"
                        className="input-field"
                        value={formData.questionnaire[`${q.id}_${idx}`] || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          questionnaire: { ...prev.questionnaire, [`${q.id}_${idx}`]: e.target.value }
                        }))}
                      />
                    ) : question.type === 'textarea' ? (
                      <textarea
                        className="input-field"
                        rows={3}
                        value={formData.questionnaire[`${q.id}_${idx}`] || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          questionnaire: { ...prev.questionnaire, [`${q.id}_${idx}`]: e.target.value }
                        }))}
                      />
                    ) : question.type === 'select' ? (
                      <select
                        className="input-field"
                        value={formData.questionnaire[`${q.id}_${idx}`] || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          questionnaire: { ...prev.questionnaire, [`${q.id}_${idx}`]: e.target.value }
                        }))}
                      >
                        <option value="">Selecione...</option>
                        {question.options?.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : null}
                  </div>
                ))}
              </div>
            ))}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setCurrentStep(customFields.length > 0 ? 1 : 0)}
                className="btn-secondary flex-1"
              >
                Voltar
              </button>
              <button
                onClick={() => submitRegistration(formData.personal!)}
                disabled={isSubmitting}
                className="btn-primary flex-1"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin mr-2" />
                    A processar...
                  </>
                ) : (
                  'Finalizar Inscrição'
                )}
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar...</span>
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

  return (
    <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
      <PublicNavbar />
      
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Breadcrumb items={[
          { label: 'Eventos', href: '/eventos' },
          { label: event.title, href: `/eventos/${slug}` },
          { label: isWaitlist ? 'Lista de Espera' : 'Inscrição' }
        ]} />

        <div className="mt-6">
          <div className="card">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-content">
                {isWaitlist ? 'Lista de Espera' : 'Inscrição'}
              </h1>
              <p className="text-content-subtle mt-1">
                {event.title} • {formatCurrency(event.price)}
              </p>
            </div>

            <Stepper steps={steps} currentStep={currentStep} />

            <div className="mt-8">
              {renderStep()}
            </div>
          </div>
        </div>
      </main>

      <PoweredByWebWorkX />

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmation}
        onClose={() => {
          setShowConfirmation(false);
          router.push('/eventos');
        }}
        title={isWaitlist ? 'Adicionado à Lista de Espera!' : 'Inscrição Confirmada!'}
      >
        <div className="text-center py-8">
          <CheckCircle size={64} className="mx-auto text-success mb-4" />
          <p className="text-content-subtle mb-4">
            {isWaitlist 
              ? 'Você foi adicionado à lista de espera. Será notificado quando houver vagas disponíveis.'
              : 'Sua inscrição foi realizada com sucesso!'
            }
          </p>
          {!isWaitlist && registrationId && (
            <div className="mb-6">
              <p className="text-sm text-content-subtle mb-2">Seu QR Code para check-in:</p>
              <QRCodeDisplay value={registrationId} size={200} />
            </div>
          )}
          <button
            onClick={() => router.push('/eventos')}
            className="btn-primary"
          >
            Ver Mais Eventos
          </button>
        </div>
      </Modal>
    </div>
  );
}
