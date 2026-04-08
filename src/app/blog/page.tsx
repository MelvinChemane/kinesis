'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { blog } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { BlogPost } from '@/types';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Badge } from '@/components/ui/Badge';

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await blog.list({ status: 'publicado' });
        console.log('Blog API response:', response);
        const postsData = response.data || response;
        const postsArray = Array.isArray(postsData) ? postsData : (postsData as Record<string, unknown>)?.items as BlogPost[] || [];
        console.log('Posts array:', postsArray);
        setPosts(postsArray);
      } catch (error) {
        console.error('Error fetching blog posts:', error);
        toast.error('Erro ao carregar artigos do blog');
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
        <PublicNavbar />
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <div className="card flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        </main>
        <PoweredByWebWorkX />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-muted pb-10">
      <PublicNavbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Breadcrumb items={[{ label: 'Blog' }]} />

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-content mb-2">Blog</h1>
          <p className="text-content-subtle mb-8">
            Notícias, dicas e atualizações sobre eventos
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <article key={post.id} className="card hover:shadow-md transition-shadow">
                <div className="aspect-video bg-surface-muted rounded-xl mb-4" />
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="info">{post.category}</Badge>
                  <span className="text-xs text-content-subtle">•</span>
                  <span className="text-xs text-content-subtle">{formatDate(post.created_at)}</span>
                </div>
                <h2 className="text-lg font-semibold text-content mb-2">{post.title}</h2>
                <p className="text-sm text-content-subtle mb-4 line-clamp-2">{post.excerpt}</p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-primary font-medium text-sm hover:underline"
                >
                  Ler mais →
                </Link>
              </article>
            ))}
          </div>

          {posts.length === 0 && (
            <div className="text-center py-12 card">
              <p className="text-content-subtle">Nenhum artigo encontrado.</p>
            </div>
          )}
        </div>
      </main>

      <PoweredByWebWorkX />
    </div>
  );
}
