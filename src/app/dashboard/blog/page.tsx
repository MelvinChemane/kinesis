'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Loader2, FileText } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { blog } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { BlogPost } from '@/types';

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch blog posts on mount
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const response = await blog.list();
        const postsData = response.data || response;
        setPosts(Array.isArray(postsData) ? postsData : postsData?.items || []);
      } catch (error) {
        console.error('Error fetching blog posts:', error);
        toast.error('Erro ao carregar artigos');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await blog.delete(id);
      setPosts(posts.filter(p => p.id !== id));
      toast.success('Artigo eliminado com sucesso!');
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error('Erro ao eliminar artigo');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-content">Blog</h1>
            <p className="text-content-subtle mt-1">Gerencie os artigos do blog</p>
          </div>
        </div>
        <div className="card flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-content-subtle">A carregar artigos...</span>
        </div>
      </div>
    );
  }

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
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <FileText size={48} className="mx-auto text-content-subtle mb-4" />
            <p className="text-content-subtle">Nenhum artigo encontrado.</p>
          </div>
        ) : (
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
                        <p className="text-sm text-content-subtle line-clamp-1">{post.excerpt}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge ${post.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                        {post.status === 'published' ? 'Publicado' : 'Rascunho'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-content-subtle">
                      {formatDate(post.created_at)}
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
                          className="p-2 text-content-subtle hover:text-red-600 transition-colors"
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
        )}
      </div>
    </div>
  );
}
