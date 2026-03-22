'use client';

import { useState } from 'react';
import { FileText, Plus, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: 'published' | 'draft';
  created_at: string;
}

const mockPosts: BlogPost[] = [
  {
    id: '1',
    title: 'Como Organizar Eventos de Sucesso',
    slug: 'como-organizar-eventos-sucesso',
    excerpt: 'Dicas essenciais para planificar e executar eventos memoráveis...',
    status: 'published',
    created_at: '2026-01-15T10:00:00Z',
  },
  {
    id: '2',
    title: 'Tendências de Eventos para 2026',
    slug: 'tendencias-eventos-2026',
    excerpt: 'Descubra as principais tendências que vão moldar o setor...',
    status: 'draft',
    created_at: '2026-01-10T14:30:00Z',
  },
];

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>(mockPosts);

  const handleDelete = (id: string) => {
    setPosts(posts.filter(p => p.id !== id));
    toast.success('Artigo eliminado com sucesso!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-content">Blog</h1>
          <p className="text-content-subtle mt-1">Gerencie os artigos do blog</p>
        </div>
        <Link href="/dashboard/blog/novo" className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Novo Artigo
        </Link>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-content">Título</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Estado</th>
                <th className="text-left py-3 px-4 font-semibold text-content">Data</th>
                <th className="text-right py-3 px-4 font-semibold text-content">Ações</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-content">{post.title}</p>
                      <p className="text-sm text-content-subtle">{post.excerpt}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`badge ${post.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                      {post.status === 'published' ? 'Publicado' : 'Rascunho'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-content-subtle">
                    {new Date(post.created_at).toLocaleDateString('pt-PT')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/dashboard/blog/${post.id}/editar`}
                        className="p-2 text-content-subtle hover:text-primary transition-colors"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="p-2 text-content-subtle hover:text-error transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
