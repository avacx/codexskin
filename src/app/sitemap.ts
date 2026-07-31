import type { MetadataRoute } from 'next';
import { getAllPetSlugs, getAllSkinSlugs } from '@/data/catalog';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';

const STATIC_PATHS = [
  '',
  '/skins',
  '/pets',
  '/install-guide',
  '/about',
  '/privacy-policy',
  '/terms-of-service',
];

function localeUrl(path: string, locale: string): string {
  const prefix = locale === defaultLocale ? '' : `/${locale}`;
  return `${envConfigs.app_url}${prefix}${path}`;
}

function entry(
  path: string,
  options: Partial<MetadataRoute.Sitemap[number]> = {}
): MetadataRoute.Sitemap[number] {
  return {
    url: localeUrl(path, defaultLocale),
    alternates: {
      languages: Object.fromEntries(
        locales.map((locale) => [locale, localeUrl(path, locale)])
      ),
    },
    ...options,
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = STATIC_PATHS.map((path) =>
    entry(path, {
      changeFrequency: path === '' ? 'weekly' : 'monthly',
      priority:
        path === '' ? 1 : path === '/skins' || path === '/pets' ? 0.9 : 0.7,
    })
  );

  const skinPages = getAllSkinSlugs().map((slug) =>
    entry(`/skins/${slug}`, {
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  );

  const petPages = getAllPetSlugs().map((slug) =>
    entry(`/pets/${slug}`, {
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  );

  return [...pages, ...skinPages, ...petPages];
}
