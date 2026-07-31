import type { Metadata } from 'next';
import { getAllSkins } from '@/data/catalog';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { CatalogPagination } from '@/components/catalog-pagination';
import { CatalogToolbar } from '@/components/catalog-toolbar';
import { SkinCard } from '@/components/skin-card';
import { SkinGrid } from '@/components/skin-grid';

export const revalidate = 86400;

const PER_PAGE = 24;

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
  searchParams: Promise<{
    category?: string;
    appearance?: string;
    platform?: string;
    sort?: string;
    q?: string;
    page?: string;
  }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'gallery' });

  const allSkins = getAllSkins();

  let filtered = [...allSkins];

  if (sp.q) {
    const q = sp.q.toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );
  }

  if (sp.category && sp.category !== 'all') {
    filtered = filtered.filter((s) => s.category === sp.category);
  }

  if (sp.appearance && sp.appearance !== 'all') {
    filtered = filtered.filter((s) => s.appearance === sp.appearance);
  }

  if (sp.platform && sp.platform !== 'all') {
    filtered = filtered.filter((s) => s.platforms.includes(sp.platform!));
  }

  const sortKey = sp.sort || 'popular';
  if (sortKey === 'popular') {
    filtered.sort((a, b) => b.downloadCount - a.downloadCount);
  } else if (sortKey === 'newest') {
    filtered.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } else if (sortKey === 'name') {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(
    Math.max(1, parseInt(sp.page || '1', 10) || 1),
    totalPages
  );
  const paginated = filtered.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE
  );

  const categories = [...new Set(allSkins.map((s) => s.category))].sort();

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight">
              {t('gallery.title')}
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              {t('gallery.description')}
            </p>
          </div>

          <div className="mb-8">
            <CatalogToolbar
              searchPlaceholder={t('gallery.search_placeholder')}
              filters={[
                {
                  key: 'category',
                  label: t('gallery.all'),
                  options: categories.map((c) => ({
                    value: c,
                    label: t(`categories.${c}`),
                  })),
                },
                {
                  key: 'appearance',
                  label: t('gallery.all'),
                  options: [
                    { value: 'light', label: '☀️ Light' },
                    { value: 'dark', label: '🌙 Dark' },
                  ],
                },
                {
                  key: 'platform',
                  label: t('gallery.all'),
                  options: [
                    { value: 'macos', label: 'macOS' },
                    { value: 'windows', label: 'Windows' },
                  ],
                },
              ]}
              sortOptions={[
                { value: 'popular', label: t('gallery.sort_popular') },
                { value: 'newest', label: t('gallery.sort_newest') },
                { value: 'name', label: t('gallery.sort_name') },
              ]}
              resultCount={filtered.length}
              resultLabel={t('gallery.results')}
            />
          </div>

          {paginated.length === 0 ? (
            <p className="text-muted-foreground py-12 text-center">
              {t('gallery.no_results')}
            </p>
          ) : (
            <>
              <SkinGrid>
                {paginated.map((skin) => (
                  <SkinCard
                    key={skin.slug}
                    slug={skin.slug}
                    title={skin.title}
                    author={skin.author}
                    appearance={skin.appearance}
                    platforms={skin.platforms}
                    downloadCount={skin.downloadCount}
                    preview={skin.preview}
                  />
                ))}
              </SkinGrid>
              <CatalogPagination
                totalPages={totalPages}
                currentPage={currentPage}
              />
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
