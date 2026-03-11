'use client';

import { User, Mail, Phone } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Breadcrumb } from '@/components/ui/Breadcrumb';

const profileSchema = z.object({
  name: z.string().min(2, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user } = useAuth();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileFormData>({
 resolver: zodResolver(profileSchema),
   defaultValues: {
    name: user?.name || '',
    email: user?.email || '',
     phone: user?.phone || '',
    },
  });

  const onSubmit = async () => {
   await new Promise((resolve) => setTimeout(resolve, 500));
   toast.success('Perfil atualizado com sucesso!');
  };

 return (
    <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
      <PublicNavbar />
      
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Breadcrumb items={[{ label: 'O Meu Perfil' }]} />

        <div className="mt-6 card">
          <h1 className="text-2xl font-bold text-content mb-6">Dados Pessoais</h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">Nome Completo</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" size={20} />
                <input
              type="text"
                 {...register('name')}
                 className="input-field pl-10"
                  placeholder="Seu nome"
                />
              </div>
              {errors.name && <p className="error-text">{errors.name.message}</p>}
            </div>

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" size={20} />
                <input
              type="email"
                 {...register('email')}
                 className="input-field pl-10"
                  placeholder="seu@email.com"
                />
              </div>
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Telefone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" size={20} />
                <input
              type="tel"
                 {...register('phone')}
                 className="input-field pl-10"
                  placeholder="+351 912 345 678"
                />
              </div>
              {errors.phone && <p className="error-text">{errors.phone?.message}</p>}
            </div>

            <div className="pt-4">
              <button
            type="submit"
                disabled={isSubmitting}
               className="btn-primary"
              >
                {isSubmitting ? 'A guardar...' : 'Guardar Alterações'}
              </button>
            </div>
          </form>
        </div>
      </main>

      <PoweredByWebWorkX />
    </div>
  );
}
