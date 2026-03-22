'use client';

import { useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function NewBlogPostPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    status: 'draft',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast.success('Artigo criado com sucesso!');
    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/blog" className="p-2 hover:bg-surface-muted rounded-lg transition-colors">
          <ArrowLeft size={24} className="text-content-subtle" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-content">Novo Artigo</h1>
          <p className="text-content-subtle mt-1">Crie um novo artigo para o blog</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="label">Título *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input-field"
                placeholder="Ex: Como Organizar Eventos de Sucesso"
                required
              />
            </div>

            <div>
              <label className="label">Resumo *</label>
              <textarea
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                className="input-field"
                rows={3}
                placeholder="Breve descrição do artigo..."
                required
              />
            </div>

            <div>
              <label className="label">Conteúdo *</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="input-field min-h-[300px]"
                placeholder="Escreva o conteúdo do artigo..."
                required
              />
            </div>

            <div>
              <label className="label">Estado</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input-field"
              >
                <option value="draft">Rascunho</option>
                <option value="published">Publicado</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Link href="/dashboard/blog" className="btn-secondary">
              Cancelar
            </Link>
            <button
              type="submit"
              className="btn-primary flex items-center gap-2"
              disabled={isLoading}
            >
              <Save size={20} />
              {isLoading ? 'A guardar...' : 'Guardar Artigo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
