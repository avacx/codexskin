import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { skins } from '@/data/skins';
import { Header } from '@/blocks/header';
import { Footer } from '@/blocks/footer';
import { SkinCard } from '@/components/skin-card';
import { SkinGrid } from '@/components/skin-grid';
import { CategoryFilter } from '@/components/category-filter';

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'gallery' });

  const urlFor = (loc: string) => {
    const prefix = loc === defaultLocale ? '' : `/${loc}`;
    return `${envConfigs.app_url}${prefix}/skins`;
  };

  return {
    title: t('gallery.title'),
    description: t('gallery.description'),
    alternates: {
      canonical: urlFor(locale),
      languages: Object.fromEntries(locales.map((loc) => [loc, urlFor(loc)])),
    },
  };
}

export default async function SkinsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale } = await params;
  const { category } = await searchParams;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'gallery' });

  const filteredSkins = category
    ? skins.filter((s) => s.category === category)
    : skins;

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight">
              {t('gallery.title')}
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              {t('gallery.description')}
            </p>
          </div>

          <div className="mb-8">
            <CategoryFilter />
          </div>

          {filteredSkins.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">
              {t('gallery.no_results')}
            </p>
          ) : (
            <SkinGrid>
              {filteredSkins.map((skin) => (
                <SkinCard
                  key={skin.slug}
                  slug={skin.slug}
                  title={t(`skins.${skin.slug}.title`)}
                  categoryLabel={t(`categories.${skin.category}`)}
                  preview={skin.preview}
                />
              ))}
            </SkinGrid>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
