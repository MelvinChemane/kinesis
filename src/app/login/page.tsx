'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'A palavra-passe deve ter pelo menos 6 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const {
  register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
  resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
  setIsLoading(true);
  try {
    console.log('1. Submitting login...');
    await login(data.email, data.password);
    console.log('2. Login successful');
    console.log('3. Redirect target:', redirect);
    console.log('4. Cookies:', document.cookie);
    toast.success('Sessão iniciada com sucesso!');
    await new Promise(r => setTimeout(r, 200));
    console.log('5. About to redirect...');
    window.location.href = redirect;
    console.log('6. Redirect called'); // may not appear
  } catch (e) {
    console.error('Login error:', e);
    toast.error('Credenciais inválidas. Tente novamente.');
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
              <h1 className="text-2xl font-bold text-content mt-4">Iniciar Sessão</h1>
              <p className="text-content-subtle mt-2">
               Aceda à sua conta para continuar
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                {isLoading ? 'A processar...' : 'Entrar'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-content-subtle">
              Não tem uma conta?{' '}
              <Link href="/registar" className="text-primary font-medium hover:underline">
                Registe-se gratuitamente
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PoweredByWebWorkX />
    </div>
  );
}
