'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Stepper } from '@/components/ui/Stepper';
import { Modal } from '@/components/ui/Modal';
import { QRCodeDisplay } from '@/components/ui/QRCodeDisplay';
import { mockCustomFields, mockQuestionnaires } from '@/lib/mock-data';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

const personalInfoSchema = z.object({
  name: z.string().min(2, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  phone: z.string().min(9, 'Telefone inválido'),
});

type PersonalInfoFormData = z.infer<typeof personalInfoSchema>;

export default function EventRegistrationPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const [currentStep, setCurrentStep] = useState(0);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);

  const steps = ['Dados Pessoais', 'Campos Personalizados', 'Questionário', 'Confirmação'];

  const {
   register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<PersonalInfoFormData>({
   resolver: zodResolver(personalInfoSchema),
  });

  const onSubmit = async (data: PersonalInfoFormData) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    toast.success('Inscrição realizada com sucesso!');
   setRegistrationComplete(true);
   setShowConfirmation(true);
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
               type="text"
                {...register('name')}
                className="input-field"
                placeholder="Seu nome"
              />
              {errors.name && <p className="error-text">{errors.name.message}</p>}
            </div>

            <div>
              <label className="label">Email</label>
              <input
               type="email"
                {...register('email')}
                className="input-field"
                placeholder="seu@email.com"
              />
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Telefone</label>
              <input
               type="tel"
                {...register('phone')}
                className="input-field"
                placeholder="+351 912 345 678"
              />
              {errors.phone && <p className="error-text">{errors.phone.message}</p>}
            </div>
          </div>
        );

      case 1:
       return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-content mb-4">Informações Adicionais</h2>
            {mockCustomFields.map((field) => (
              <div key={field.id}>
                <label className="label">
                  {field.label} {field.required && <span className="text-red-600">*</span>}
                </label>
                {field.type === 'dropdown' ? (
                  <select className="input-field">
                    <option value="">Selecionar...</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea className="input-field" rows={3} />
                ) : (
                  <input type={field.type} className="input-field" />
                )}
              </div>
            ))}
          </div>
        );

      case 2:
       return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-content mb-4">Questionário Pré-Evento</h2>
            {mockQuestionnaires[0]?.questions.map((q) => (
              <div key={q.id}>
                <label className="label">
                  {q.text} {q.required && <span className="text-red-600">*</span>}
                </label>
                {q.type === 'multiple_choice' ? (
                  <div className="space-y-2">
                    {q.options?.map((opt) => (
                      <label key={opt} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name={q.id} className="w-4 h-4" />
                        <span className="text-sm text-content">{opt}</span>
                      </label>
                    ))}
                  </div>
                ) : q.type === 'yes_no' ? (
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name={q.id} className="w-4 h-4" />
                      <span className="text-sm text-content">Sim</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name={q.id} className="w-4 h-4" />
                      <span className="text-sm text-content">Não</span>
                    </label>
                  </div>
                ) : (
                  <textarea className="input-field" rows={3} />
                )}
              </div>
            ))}
          </div>
        );

      case 3:
       return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-content mb-4">Confirmar Inscrição</h2>
            <div className="bg-surface-muted rounded-xl p-4 space-y-2">
              <p className="text-sm"><strong>Nome:</strong> {watch('name')}</p>
              <p className="text-sm"><strong>Email:</strong> {watch('email')}</p>
              <p className="text-sm"><strong>Telefone:</strong> {watch('phone')}</p>
            </div>
            <p className="text-sm text-content-subtle">
              Ao confirmar, concorda com os nossos termos e condições.
            </p>
          </div>
        );

      default:
       return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
      <PublicNavbar />
      
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Breadcrumb items={[
          { label: 'Eventos', href: '/eventos' },
          { label: 'Inscrição' }
        ]} />

        <div className="mt-6 card">
          <Stepper steps={steps} currentStep={currentStep} />
          
          <form onSubmit={handleSubmit(onSubmit)} className="mt-8">
            {renderStep()}

            <div className="mt-8 flex justify-between">
              {currentStep > 0 ? (
                <button
                 type="button"
                 onClick={() => setCurrentStep(currentStep - 1)}
                  className="btn-outline"
                >
                  Anterior
                </button>
              ) : (
                <button
                 type="button"
                 onClick={() => router.back()}
                  className="btn-ghost"
                >
                  Cancelar
                </button>
              )}

              {currentStep < steps.length - 1 ? (
                <button
                 type="button"
                 onClick={() => setCurrentStep(currentStep + 1)}
                  className="btn-primary"
                >
                  Próximo
                </button>
              ) : (
                <button
                 type="submit"
                  disabled={isSubmitting}
                  className="btn-primary"
                >
                  {isSubmitting ? 'A processar...' : 'Confirmar Inscrição'}
                </button>
              )}
            </div>
          </form>
        </div>
      </main>

      <Modal
       isOpen={showConfirmation}
       onClose={() => setShowConfirmation(false)}
        title="Inscrição Confirmada!"
        size="md"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-content mb-4">
            A sua inscrição foi confirmada com sucesso!
          </p>
          <QRCodeDisplay value="REG-123456-QRCODE" size={150} />
          <p className="text-xs text-content-subtle mt-2">
            Mostre este QR code no check-in do evento
          </p>
          <div className="mt-6 flex gap-3">
            <button onClick={() => setShowConfirmation(false)} className="btn-outline flex-1">
              Fechar
            </button>
            <button onClick={() => router.push('/')} className="btn-primary flex-1">
              Voltar ao Início
            </button>
          </div>
        </div>
      </Modal>

      <PoweredByWebWorkX />
    </div>
  );
}
