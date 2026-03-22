'use client';

import { useEffect, useState } from 'react';
import { User, Mail, Phone, Camera, ArrowLeft, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { getInitials } from '@/lib/utils';

const profileSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function EditProfilePage() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  });

  const onSubmit = async (formData: ProfileFormData) => {
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/users/me', {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(formData),
      // });
      
      await new Promise((resolve) => setTimeout(resolve, 800));
      
      toast.success('Perfil atualizado com sucesso!');
      console.log('Profile updated:', formData);
    } catch {
      toast.error('Erro ao atualizar perfil. Tente novamente.');
    }
  };

  if (!mounted) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/perfil"
          className="p-2 hover:bg-surface-muted rounded-lg transition-colors"
        >
          <ArrowLeft size={20} className="text-content-subtle" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-content">Editar Perfil</h1>
          <p className="text-content-subtle mt-1">Atualize os seus dados pessoais</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Photo Card */}
        <div className="card lg:col-span-1 h-fit">
          <h3 className="text-lg font-semibold text-content mb-4">Foto de Perfil</h3>
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-primary text-white flex items-center justify-center text-4xl font-bold">
                {user?.name ? getInitials(user.name) : '?'}
              </div>
              <button className="absolute bottom-0 right-0 p-3 bg-white rounded-full shadow-md border border-border hover:bg-surface-muted transition-colors">
                <Camera size={20} className="text-content-subtle" />
              </button>
            </div>
            <p className="text-sm text-content-subtle mt-4 text-center">
              Clique no ícone da câmera para alterar a foto
            </p>
          </div>
        </div>

        {/* Edit Form */}
        <div className="card lg:col-span-2">
          <h3 className="text-lg font-semibold text-content mb-6">Dados Pessoais</h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Name Field */}
            <div>
              <label className="label">Nome Completo *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" size={20} />
                <input
                  type="text"
                  {...register('name')}
                  className="input-field pl-10"
                  placeholder="Seu nome completo"
                />
              </div>
              {errors.name && <p className="error-text">{errors.name.message}</p>}
            </div>

            {/* Email Field */}
            <div>
              <label className="label">Email *</label>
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

            {/* Phone Field */}
            <div>
              <label className="label">Telefone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" size={20} />
                <input
                  type="tel"
                  {...register('phone')}
                  className="input-field pl-10"
                  placeholder="+258 84 123 4567"
                />
              </div>
              {errors.phone && <p className="error-text">{errors.phone.message}</p>}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-4 border-t border-border">
              <Link href="/perfil" className="btn-ghost">
                Cancelar
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary flex items-center gap-2"
              >
                <Save size={18} />
                {isSubmitting ? 'A guardar...' : 'Guardar Alterações'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Security Section */}
      <div className="card">
        <h3 className="text-lg font-semibold text-content mb-4">Segurança</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-content">Alterar Palavra-passe</p>
            <p className="text-sm text-content-subtle">Atualize a sua palavra-passe regularmente para maior segurança</p>
          </div>
          <button className="btn-outline" disabled>
            Em breve
          </button>
        </div>
      </div>
    </div>
  );
}
