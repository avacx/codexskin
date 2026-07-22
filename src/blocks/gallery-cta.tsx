import { getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export async function GalleryCTA() {
  const t = await getTranslations('gallery');

  return (
    <section className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-3xl border border-dashed border-border bg-muted/20 px-8 py-16 text-center">
        <h2 className="text-3xl font-bold tracking-tight">
          {t('cta.headline')}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          {t('cta.subheadline')}
        </p>
        <Link
          href="/skins"
          className={cn(buttonVariants({ size: 'lg' }), 'mt-8 text-base')}
        >
          {t('cta.button')}
        </Link>
      </div>
    </section>
  );
}
