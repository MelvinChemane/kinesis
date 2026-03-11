'use client';

import { useState } from 'react';
import Link from 'next/link';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';

const registerSchema = z.object({
  name: z.string().min(2, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'A palavra-passe deve ter pelo menos 6 caracteres'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const {
  register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
  resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
   setIsLoading(true);
   try {
      await registerUser(data.name, data.email, data.password);
      toast.success('Conta criada com sucesso!');
      // Use window.location for a full page reload to ensure cookies are sent
      window.location.href = '/dashboard';
    } catch {
      toast.error('Erro ao criar conta. Tente novamente.');
    } finally {
     setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
      <PublicNavbar />
      
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="card">
            <div className="text-center mb-8">
              <Link href="/" className="text-3xl font-bold text-primary">
                Kinesis
              </Link>
              <h1 className="text-2xl font-bold text-content mt-4">Criar Conta</h1>
              <p className="text-content-subtle mt-2">
                Junte-se à nossa plataforma gratuitamente
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                <label className="label">Palavra-passe</label>
                <input
                type="password"
                  {...register('password')}
                  className="input-field"
                  placeholder="••••••••"
                />
                {errors.password && <p className="error-text">{errors.password.message}</p>}
              </div>

              <button
              type="submit"
                disabled={isLoading}
                className="w-full btn-primary"
              >
                {isLoading ? 'A processar...' : 'Criar Conta'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-content-subtle">
              Já tem uma conta?{' '}
              <Link href="/login" className="text-primary font-medium hover:underline">
                Iniciar sessão
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PoweredByWebWorkX />
    </div>
  );
}
