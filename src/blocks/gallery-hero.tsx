import { getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export async function GalleryHero() {
  const t = await getTranslations('gallery');

  return (
    <section className="relative flex min-h-[70vh] flex-col items-center justify-center px-4 py-24 text-center">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/5 via-background to-background" />
      <div className="relative max-w-3xl space-y-6">
        <h1 className="font-serif text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
          {t('hero.headline')}
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground sm:text-xl">
          {t('hero.subheadline')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/skins"
            className={cn(buttonVariants({ size: 'lg' }), 'text-base')}
          >
            {t('hero.cta')}
          </Link>
          <Link
            href="/install-guide"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'lg' }),
              'text-base'
            )}
          >
            {t('hero.secondary')}
          </Link>
        </div>
      </div>
    </section>
  );
}
