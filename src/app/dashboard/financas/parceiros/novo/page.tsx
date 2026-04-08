'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { partners } from '@/lib/api';
import type { Partner } from '@/types';

const categoryLabels: Record<string, string> = {
  technology: 'Tecnologia',
  media: 'Media',
  education: 'Educação',
  financial: 'Financeiro',
  venue: 'Espaço',
  catering: 'Catering',
  other: 'Outro',
};

export default function NewPartnerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'other',
    description: '',
    website_url: '',
    logo_url: '',
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    is_active: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await partners.create(formData);
      toast.success('Parceiro criado com sucesso!');
      router.push('/dashboard/financas/parceiros');
    } catch (error) {
      console.error('Error creating partner:', error);
      toast.error('Erro ao criar parceiro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/financas/parceiros" className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
          <ArrowLeft size={24} className="text-content" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-content">Novo Parceiro</h1>
          <p className="text-content-subtle mt-1">Adicione um novo parceiro</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Nome do Parceiro *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
                placeholder="Ex: Empresa XYZ"
                required
              />
            </div>

            <div>
              <label className="label">Categoria *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input-field"
                required
              >
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="label">Descrição</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field min-h-[100px]"
                placeholder="Descreva o parceiro..."
              />
            </div>

            <div>
              <label className="label">Nome do Contacto *</label>
              <input
                type="text"
                value={formData.contact_name}
                onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                className="input-field"
                placeholder="Nome completo"
                required
              />
            </div>

            <div>
              <label className="label">Email de Contacto *</label>
              <input
                type="email"
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                className="input-field"
                placeholder="contacto@empresa.com"
                required
              />
            </div>

            <div>
              <label className="label">Telefone de Contacto</label>
              <input
                type="tel"
                value={formData.contact_phone}
                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                className="input-field"
                placeholder="+258 84 123 4567"
              />
            </div>

            <div>
              <label className="label">Website</label>
              <input
                type="url"
                value={formData.website_url}
                onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                className="input-field"
                placeholder="https://www.empresa.com"
              />
            </div>

            <div>
              <label className="label">URL do Logo</label>
              <input
                type="url"
                value={formData.logo_url}
                onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                className="input-field"
                placeholder="https://exemplo.com/logo.png"
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
              />
              <label htmlFor="is_active" className="text-content">
                Parceiro ativo
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-border">
            <Link href="/dashboard/financas/parceiros" className="btn-secondary">
              Cancelar
            </Link>
            <button
              type="submit"
              className="btn-primary flex items-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  A guardar...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Guardar Parceiro
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
