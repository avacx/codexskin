import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAllPets,
  getAllPetSlugs,
  getPetBySlug,
  getPetCategories,
  getPetCollections,
} from '@/data/catalog';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { cn } from '@/lib/utils';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { CopyCommandButton } from '@/components/copy-command-button';
import { PetCard } from '@/components/pet-card';
import { PetPreview } from '@/components/pet-preview';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

export const revalidate = 86400;

export function generateStaticParams() {
  return getAllPetSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const pet = getPetBySlug(slug);
  if (!pet) return {};

  const name = pet.localizedNames[locale] || pet.name;
  const urlFor = (loc: string) => {
    const prefix = loc === defaultLocale ? '' : `/${loc}`;
    return `${envConfigs.app_url}${prefix}/pets/${slug}`;
  };

  return {
    title: name,
    description: pet.description || `Free Codex Pet: ${name}`,
    openGraph: {
      images: [
        {
          url: `${envConfigs.app_url}${pet.preview}`,
          width: 192,
          height: 208,
        },
      ],
    },
    alternates: {
      canonical: urlFor(locale),
      languages: Object.fromEntries(locales.map((loc) => [loc, urlFor(loc)])),
    },
  };
}

export default async function PetDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const pet = getPetBySlug(slug);
  if (!pet) notFound();

  const t = await getTranslations({ locale, namespace: 'pets' });
  const categories = getPetCategories();
  const collections = getPetCollections();
  const allPets = getAllPets();

  const displayName = pet.localizedNames[locale] || pet.name;
  const altName =
    locale === 'zh'
      ? pet.localizedNames.en || pet.name
      : pet.localizedNames.zh || '';

  const catLabel =
    categories.find(
      (c) => c.slug === pet.category.toLowerCase().replace(/\s+/g, '-')
    )?.label[locale] || pet.category;

  const relatedPets = allPets
    .filter(
      (p) =>
        p.slug !== slug &&
        (p.collections.some((c) => pet.collections.includes(c)) ||
          p.category === pet.category)
    )
    .slice(0, 6);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: displayName,
    description: pet.description,
    author: { '@type': 'Person', name: pet.author },
    license: pet.license,
    image: `${envConfigs.app_url}${pet.preview}`,
    isAccessibleForFree: true,
  };

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/pets"
            className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1 text-sm"
          >
            &larr; {t('back_to_pets')}
          </Link>

          <div className="grid gap-8 lg:grid-cols-2">
            <PetPreview
              slug={slug}
              name={displayName}
              localPreview={pet.preview}
              actionLabels={{
                idle: t('action.idle'),
                waving: t('action.waving'),
                'running-right': t('action.running'),
                waiting: t('action.waiting'),
                review: t('action.review'),
              }}
            />

            <div className="flex flex-col gap-6">
              <div>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  <Badge className="bg-emerald-500/90 text-white">Free</Badge>
                  <Badge variant="secondary">{catLabel}</Badge>
                  <Badge variant="outline">v{pet.spriteVersionNumber}</Badge>
                </div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {displayName}
                </h1>
                {altName && (
                  <p className="text-muted-foreground mt-1 text-lg">
                    {altName}
                  </p>
                )}
                {pet.description && (
                  <p className="text-muted-foreground mt-3">
                    {pet.description}
                  </p>
                )}
              </div>

              <div className="border-border bg-muted/30 space-y-3 rounded-xl border p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t('author')}</span>
                  {pet.authorUrl ? (
                    <a
                      href={pet.authorUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary font-medium hover:underline"
                    >
                      {pet.author}
                    </a>
                  ) : (
                    <span className="font-medium">{pet.author}</span>
                  )}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t('category')}</span>
                  <span className="font-medium">{catLabel}</span>
                </div>
                {pet.collections.length > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t('collections')}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {pet.collections.map((c) => {
                        const col = collections.find((x) => x.slug === c);
                        return (
                          <Badge key={c} variant="outline" className="text-xs">
                            {col?.title[locale] || col?.title.en || c}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{t('license')}</span>
                  <span className="font-medium">{pet.license}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('sprite_version')}
                  </span>
                  <span className="font-medium">
                    v{pet.spriteVersionNumber}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold">{t('install_title')}</h3>
                <div className="space-y-2">
                  <p className="text-muted-foreground text-xs font-medium">
                    macOS / Linux
                  </p>
                  <CopyCommandButton command={pet.installCommandMac} />
                </div>
                <div className="space-y-2">
                  <p className="text-muted-foreground text-xs font-medium">
                    Windows
                  </p>
                  <CopyCommandButton command={pet.installCommandWindows} />
                </div>
              </div>

              <Link
                href="/install-guide"
                className={cn(buttonVariants({ variant: 'outline' }), 'gap-2')}
              >
                {t('full_guide')}
              </Link>
            </div>
          </div>

          {relatedPets.length > 0 && (
            <div className="mt-16">
              <h2 className="mb-6 text-2xl font-bold">{t('related')}</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {relatedPets.map((p) => (
                  <PetCard
                    key={p.slug}
                    slug={p.slug}
                    name={p.localizedNames[locale] || p.name}
                    author={p.author}
                    category={
                      categories.find(
                        (c) =>
                          c.slug ===
                          p.category.toLowerCase().replace(/\s+/g, '-')
                      )?.label[locale] || p.category
                    }
                    spriteVersion={p.spriteVersionNumber}
                    preview={p.preview}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
