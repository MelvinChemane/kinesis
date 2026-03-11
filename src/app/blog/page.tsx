'use client';

import Link from 'next/link';
import { Calendar, User } from 'lucide-react';
import { mockBlogPosts } from '@/lib/mock-data';
import { formatDate } from '@/lib/utils';
import { PoweredByWebWorkX } from '@/components/layout/PoweredByWebWorkX';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Badge } from '@/components/ui/Badge';

export default function BlogPage() {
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
            {mockBlogPosts.map((post) => (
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

          {mockBlogPosts.length === 0 && (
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
