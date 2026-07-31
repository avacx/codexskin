import type { Metadata } from 'next';
import { getCatalogStats } from '@/data/catalog';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { FeaturedPets } from '@/blocks/featured-pets';
import { FeaturedSkins } from '@/blocks/featured-skins';
import { Footer } from '@/blocks/footer';
import { GalleryCTA } from '@/blocks/gallery-cta';
import { GalleryHero } from '@/blocks/gallery-hero';
import { Header } from '@/blocks/header';
import { HowItWorks } from '@/blocks/how-it-works';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'gallery' });
  const stats = getCatalogStats();

  const urlFor = (loc: string) =>
    loc === defaultLocale ? envConfigs.app_url : `${envConfigs.app_url}/${loc}`;

  const title =
    locale === 'zh'
      ? `免费 Codex 皮肤与桌面宠物下载 | TheCodexSkin`
      : `Free Codex Skins & Pets (${stats.totalResources}+) | TheCodexSkin`;

  return {
    title,
    description: t('hero.subheadline'),
    alternates: {
      canonical: urlFor(locale),
      languages: {
        ...Object.fromEntries(locales.map((loc) => [loc, urlFor(loc)])),
        'x-default': urlFor(defaultLocale),
      },
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'TheCodexSkin',
    url: envConfigs.app_url,
    description:
      'Free skins, themes, and animated desktop pets for the Codex app',
    inLanguage: ['en', 'zh'],
  };

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <main>
        <GalleryHero />
        <FeaturedSkins />
        <FeaturedPets />
        <HowItWorks />
        <GalleryCTA />
      </main>
      <Footer />
    </div>
  );
}
