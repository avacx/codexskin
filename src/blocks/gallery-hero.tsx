import { getCatalogStats } from '@/data/catalog';
import { getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

export async function GalleryHero() {
  const t = await getTranslations('gallery');
  const stats = getCatalogStats();

  return (
    <section className="relative flex min-h-[70vh] flex-col items-center justify-center px-4 py-24 text-center">
      <div className="from-primary/5 via-background to-background absolute inset-0 -z-10 bg-gradient-to-b" />
      <div className="relative max-w-3xl space-y-6">
        <h1 className="font-serif text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
          {t('hero.headline')}
        </h1>
        <p className="text-muted-foreground mx-auto max-w-2xl text-lg sm:text-xl">
          {t('hero.subheadline')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/skins"
            className={cn(buttonVariants({ size: 'lg' }), 'text-base')}
          >
            {t('hero.cta_skins')}
          </Link>
          <Link
            href="/pets"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'lg' }),
              'text-base'
            )}
          >
            {t('hero.cta_pets')}
          </Link>
        </div>
        <p className="text-muted-foreground text-sm">
          {t('hero.stats', { count: stats.totalResources })}
        </p>
      </div>
    </section>
  );
}
