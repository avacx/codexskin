import type { MetadataRoute } from 'next';

import { envConfigs } from '@/config';
import { defaultLocale, locales } from '@/config/locale';
import { getBlogPosts } from '@/content/posts';
import { getAllSkinSlugs } from '@/data/skins';

const STATIC_PATHS = [
  '',
  '/skins',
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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = STATIC_PATHS.map((path) =>
    entry(path, {
      changeFrequency: path === '' ? 'weekly' : 'monthly',
      priority: path === '' ? 1 : path === '/skins' ? 0.9 : 0.7,
    })
  );

  const skinPages = getAllSkinSlugs().map((slug) =>
    entry(`/skins/${slug}`, {
      changeFrequency: 'monthly',
      priority: 0.7,
    })
  );

  const posts = (await getBlogPosts(defaultLocale)).map((post) =>
    entry(`/blog/${post.slug}`, {
      lastModified: post.createdAt,
      changeFrequency: 'monthly',
      priority: 0.6,
    })
  );

  return [...pages, ...skinPages, ...posts];
}
