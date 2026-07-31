import type { Metadata } from 'next';
import {
  getAllPets,
  getPetCategories,
  getPetCollections,
} from '@/data/catalog';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { CatalogPagination } from '@/components/catalog-pagination';
import { CatalogToolbar } from '@/components/catalog-toolbar';
import { PetCard } from '@/components/pet-card';

export const revalidate = 86400;

const PER_PAGE = 24;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pets' });

  const urlFor = (loc: string) => {
    const prefix = loc === defaultLocale ? '' : `/${loc}`;
    return `${envConfigs.app_url}${prefix}/pets`;
  };

  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: urlFor(locale),
      languages: Object.fromEntries(locales.map((loc) => [loc, urlFor(loc)])),
    },
  };
}

function getPetDisplayName(
  pet: { name: string; localizedNames: Record<string, string> },
  locale: string
): string {
  return pet.localizedNames[locale] || pet.name;
}

export default async function PetsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    collection?: string;
    version?: string;
    sort?: string;
    q?: string;
    page?: string;
  }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'pets' });
  const allPets = getAllPets();
  const categories = getPetCategories();
  const collections = getPetCollections();

  let filtered = [...allPets];

  if (sp.q) {
    const q = sp.q.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        (p.localizedNames.zh || '').toLowerCase().includes(q) ||
        (p.localizedNames.en || '').toLowerCase().includes(q)
    );
  }

  if (sp.category && sp.category !== 'all') {
    filtered = filtered.filter(
      (p) => p.category.toLowerCase().replace(/\s+/g, '-') === sp.category
    );
  }

  if (sp.collection && sp.collection !== 'all') {
    filtered = filtered.filter((p) => p.collections.includes(sp.collection!));
  }

  if (sp.version && sp.version !== 'all') {
    const v = parseInt(sp.version, 10);
    filtered = filtered.filter((p) => p.spriteVersionNumber === v);
  }

  const sortKey = sp.sort || 'name';
  if (sortKey === 'name') {
    filtered.sort((a, b) =>
      getPetDisplayName(a, locale).localeCompare(
        getPetDisplayName(b, locale),
        locale
      )
    );
  } else if (sortKey === 'category') {
    filtered.sort((a, b) => a.category.localeCompare(b.category));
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

  const categoryOptions = categories
    .filter((c) => c.discoverable !== false)
    .map((c) => ({
      value: c.slug,
      label: c.label[locale] || c.name,
    }));

  const collectionOptions = collections
    .filter((c) => c.featured)
    .map((c) => ({
      value: c.slug,
      label: c.title[locale] || c.title.en || c.slug,
    }));

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight">{t('title')}</h1>
            <p className="text-muted-foreground mt-2 text-lg">
              {t('subtitle')}
            </p>
          </div>

          <div className="mb-8">
            <CatalogToolbar
              searchPlaceholder={t('search_placeholder')}
              filters={[
                {
                  key: 'category',
                  label: t('all'),
                  options: categoryOptions,
                },
                {
                  key: 'collection',
                  label: t('all'),
                  options: collectionOptions,
                },
                {
                  key: 'version',
                  label: t('all'),
                  options: [
                    { value: '1', label: 'v1' },
                    { value: '2', label: 'v2' },
                  ],
                },
              ]}
              sortOptions={[
                { value: 'name', label: t('sort_name') },
                { value: 'category', label: t('sort_category') },
              ]}
              resultCount={filtered.length}
              resultLabel={t('results')}
            />
          </div>

          {paginated.length === 0 ? (
            <p className="text-muted-foreground py-12 text-center">
              {t('no_results')}
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {paginated.map((pet) => (
                  <PetCard
                    key={pet.slug}
                    slug={pet.slug}
                    name={getPetDisplayName(pet, locale)}
                    author={pet.author}
                    category={
                      categories.find(
                        (c) =>
                          c.slug ===
                          pet.category.toLowerCase().replace(/\s+/g, '-')
                      )?.label[locale] || pet.category
                    }
                    spriteVersion={pet.spriteVersionNumber}
                    preview={pet.preview}
                  />
                ))}
              </div>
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
