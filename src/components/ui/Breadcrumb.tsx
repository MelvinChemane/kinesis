'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav className="flex items-center gap-1 text-sm text-content-subtle">
      <Link href="/" className="hover:text-content transition-colors">
        Início
      </Link>
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-1">
          <ChevronRight size={16} />
          {item.href ? (
            <Link href={item.href} className="hover:text-content transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-content font-medium">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}
