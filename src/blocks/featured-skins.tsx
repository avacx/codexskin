import { getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { getFeaturedSkins } from '@/data/skins';
import { SkinCard } from '@/components/skin-card';
import { SkinGrid } from '@/components/skin-grid';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export async function FeaturedSkins() {
  const t = await getTranslations('gallery');
  const featured = getFeaturedSkins().slice(0, 6);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            {t('featured.title')}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {t('featured.description')}
          </p>
        </div>
        <Link
          href="/skins"
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'hidden sm:inline-flex'
          )}
        >
          {t('featured.view_all')} &rarr;
        </Link>
      </div>
      <SkinGrid>
        {featured.map((skin) => (
          <SkinCard
            key={skin.slug}
            slug={skin.slug}
            title={t(`skins.${skin.slug}.title`)}
            categoryLabel={t(`categories.${skin.category}`)}
            preview={skin.preview}
          />
        ))}
      </SkinGrid>
      <div className="mt-8 text-center sm:hidden">
        <Link
          href="/skins"
          className={cn(buttonVariants({ variant: 'outline' }))}
        >
          {t('featured.view_all')} &rarr;
        </Link>
      </div>
    </section>
  );
}
