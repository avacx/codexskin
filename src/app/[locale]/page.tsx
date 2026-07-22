import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { Footer } from '@/blocks/footer';
import { Header } from '@/blocks/header';
import { GalleryHero } from '@/blocks/gallery-hero';
import { FeaturedSkins } from '@/blocks/featured-skins';
import { HowItWorks } from '@/blocks/how-it-works';
import { GalleryCTA } from '@/blocks/gallery-cta';

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'gallery' });

  const urlFor = (loc: string) =>
    loc === defaultLocale ? envConfigs.app_url : `${envConfigs.app_url}/${loc}`;

  const title =
    locale === 'zh'
      ? 'Codex 皮肤与桌面主题免费下载 | TheCodexSkin'
      : 'Free Codex Skins & Desktop Themes | TheCodexSkin';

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
      'Free, beautiful background skins for the Codex desktop app',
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
        <HowItWorks />
        <GalleryCTA />
      </main>
      <Footer />
    </div>
  );
}
