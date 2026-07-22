import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Monitor, Layers, Download as DownloadIcon } from 'lucide-react';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { Link } from '@/core/i18n/navigation';
import { getAllSkinSlugs, getSkinBySlug, skins } from '@/data/skins';
import { Header } from '@/blocks/header';
import { Footer } from '@/blocks/footer';
import { SkinCard } from '@/components/skin-card';
import { SkinGrid } from '@/components/skin-grid';
import { DownloadButton } from '@/components/download-button';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const revalidate = 86400;

export function generateStaticParams() {
  return getAllSkinSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const skin = getSkinBySlug(slug);
  if (!skin) return {};

  const t = await getTranslations({ locale, namespace: 'gallery' });

  const urlFor = (loc: string) => {
    const prefix = loc === defaultLocale ? '' : `/${loc}`;
    return `${envConfigs.app_url}${prefix}/skins/${slug}`;
  };

  return {
    title: t(`skins.${slug}.title`),
    description: t(`skins.${slug}.description`),
    openGraph: {
      images: [{ url: skin.preview, width: 640, height: 360 }],
    },
    alternates: {
      canonical: urlFor(locale),
      languages: Object.fromEntries(locales.map((loc) => [loc, urlFor(loc)])),
    },
  };
}

export default async function SkinDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const skin = getSkinBySlug(slug);
  if (!skin) notFound();

  const t = await getTranslations({ locale, namespace: 'gallery' });

  const related = skins
    .filter((s) => s.slug !== slug && s.category === skin.category)
    .slice(0, 3);

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/skins"
            className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            &larr; {t('gallery.back_to_gallery')}
          </Link>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="relative aspect-video overflow-hidden rounded-2xl border border-border">
                <Image
                  src={skin.preview}
                  alt={t(`skins.${slug}.title`)}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  priority
                />
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <Badge variant="secondary" className="mb-3">
                  {t(`categories.${skin.category}`)}
                </Badge>
                <h1 className="text-3xl font-bold tracking-tight">
                  {t(`skins.${slug}.title`)}
                </h1>
                <p className="mt-3 text-muted-foreground">
                  {t(`skins.${slug}.description`)}
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('gallery.resolution')}
                  </span>
                  <span className="font-medium">{skin.resolution}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('gallery.format')}
                  </span>
                  <span className="font-medium">{skin.format}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('gallery.file_size')}
                  </span>
                  <span className="font-medium">{skin.fileSize}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('gallery.platform')}
                  </span>
                  <span className="flex items-center gap-1 font-medium">
                    <Monitor className="h-3.5 w-3.5" />
                    {skin.platform === 'both'
                      ? 'macOS & Windows'
                      : skin.platform}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('gallery.author')}
                  </span>
                  {skin.authorUrl ? (
                    <a
                      href={skin.authorUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary hover:underline"
                    >
                      {skin.author}
                    </a>
                  ) : (
                    <span className="font-medium">{skin.author}</span>
                  )}
                </div>
              </div>

              <DownloadButton href={skin.full} fileSize={skin.fileSize} />

              <Link
                href="/install-guide"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'gap-2'
                )}
              >
                <Layers className="h-4 w-4" />
                {t('nav.install')}
              </Link>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-16">
              <h2 className="mb-6 text-2xl font-bold">
                {t('gallery.related')}
              </h2>
              <SkinGrid>
                {related.map((s) => (
                  <SkinCard
                    key={s.slug}
                    slug={s.slug}
                    title={t(`skins.${s.slug}.title`)}
                    categoryLabel={t(`categories.${s.category}`)}
                    preview={s.preview}
                  />
                ))}
              </SkinGrid>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
