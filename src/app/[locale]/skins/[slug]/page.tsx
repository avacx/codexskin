import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getAllSkins, getAllSkinSlugs, getSkinBySlug } from '@/data/catalog';
import {
  Download as DownloadIcon,
  ExternalLink,
  Layers,
  Monitor,
} from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { cn } from '@/lib/utils';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { SkinCard } from '@/components/skin-card';
import { SkinGrid } from '@/components/skin-grid';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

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
    title: skin.title,
    description: skin.description || t('gallery.description'),
    openGraph: {
      images: [
        {
          url: `${envConfigs.app_url}${skin.preview}`,
          width: 640,
          height: 360,
        },
      ],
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

  const related = getAllSkins()
    .filter((s) => s.slug !== slug && s.category === skin.category)
    .slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: skin.title,
    description: skin.description,
    author: { '@type': 'Person', name: skin.author },
    license: skin.license,
    image: `${envConfigs.app_url}${skin.preview}`,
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
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/skins"
            className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-1 text-sm"
          >
            &larr; {t('gallery.back_to_gallery')}
          </Link>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="border-border relative aspect-video overflow-hidden rounded-2xl border">
                <Image
                  src={skin.preview}
                  alt={skin.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  priority
                />
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  <Badge className="bg-emerald-500/90 text-white">Free</Badge>
                  {skin.appearance !== 'unknown' && (
                    <Badge variant="secondary">
                      {skin.appearance === 'light' ? '☀️ Light' : '🌙 Dark'}
                    </Badge>
                  )}
                  <Badge variant="outline">
                    {t(`categories.${skin.category}`)}
                  </Badge>
                </div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {skin.title}
                </h1>
                {skin.description && (
                  <p className="text-muted-foreground mt-3">
                    {skin.description}
                  </p>
                )}
              </div>

              <div className="border-border bg-muted/30 space-y-3 rounded-xl border p-4">
                {skin.author && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t('gallery.author')}
                    </span>
                    <span className="font-medium">{skin.author}</span>
                  </div>
                )}
                {skin.version && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t('gallery.version')}
                    </span>
                    <span className="font-medium">{skin.version}</span>
                  </div>
                )}
                {skin.fileSize && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t('gallery.file_size')}
                    </span>
                    <span className="font-medium">{skin.fileSize}</span>
                  </div>
                )}
                {skin.downloadCount > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t('gallery.downloads')}
                    </span>
                    <span className="font-medium">
                      {skin.downloadCount.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {t('gallery.platform')}
                  </span>
                  <span className="flex items-center gap-1 font-medium">
                    <Monitor className="h-3.5 w-3.5" />
                    {skin.platforms.join(' & ')}
                  </span>
                </div>
                {skin.license && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t('gallery.license')}
                    </span>
                    <span className="font-medium">{skin.license}</span>
                  </div>
                )}
                {skin.minClientVersion && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t('gallery.min_version')}
                    </span>
                    <span className="font-medium">{skin.minClientVersion}</span>
                  </div>
                )}
              </div>

              <a
                href={skin.downloadUrl}
                {...(skin.source === 'manual'
                  ? { download: `${skin.slug}.jpg` }
                  : { target: '_blank', rel: 'noopener noreferrer' })}
                className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}
              >
                <DownloadIcon className="h-5 w-5" />
                {t('gallery.download_free')}
                {skin.fileSize && (
                  <span className="text-xs opacity-70">({skin.fileSize})</span>
                )}
                {skin.source === 'dreamskin' && (
                  <ExternalLink className="h-3.5 w-3.5 opacity-50" />
                )}
              </a>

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
                    title={s.title}
                    author={s.author}
                    appearance={s.appearance}
                    platforms={s.platforms}
                    downloadCount={s.downloadCount}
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
