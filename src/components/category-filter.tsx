'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { categories } from '@/data/categories';
import { cn } from '@/lib/utils';

export function CategoryFilter() {
  const t = useTranslations('gallery');
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const active = searchParams.get('category') || 'all';

  function handleFilter(key: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (key === 'all') {
      params.delete('category');
    } else {
      params.set('category', key);
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => handleFilter('all')}
        className={cn(
          'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
          active === 'all'
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground'
        )}
      >
        {t('gallery.all')}
      </button>
      {categories.map((cat) => (
        <button
          key={cat.key}
          onClick={() => handleFilter(cat.key)}
          className={cn(
            'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
            active === cat.key
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground'
          )}
        >
          {t(`categories.${cat.key}`)}
        </button>
      ))}
    </div>
  );
}
