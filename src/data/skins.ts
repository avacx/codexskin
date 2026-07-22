import type { SkinCategory } from './categories';

export type SkinPlatform = 'macos' | 'windows' | 'both';

export interface Skin {
  slug: string;
  category: SkinCategory;
  platform: SkinPlatform;
  resolution: string;
  format: string;
  fileSize: string;
  author: string;
  authorUrl?: string;
  featured: boolean;
  createdAt: string;
  preview: string;
  full: string;
}

export const skins: Skin[] = [
  {
    slug: 'gothic-cathedral',
    category: 'gothic',
    platform: 'macos',
    resolution: '2308x1572',
    format: 'JPEG',
    fileSize: '518 KB',
    author: 'seansong-ideogram',
    authorUrl: 'https://github.com/seansong-ideogram',
    featured: true,
    createdAt: '2025-07-01',
    preview: '/skins/gothic-cathedral/preview.jpg',
    full: '/skins/gothic-cathedral/full.jpg',
  },
  {
    slug: 'pink-sakura',
    category: 'anime',
    platform: 'both',
    resolution: '1400x890',
    format: 'JPEG',
    fileSize: '185 KB',
    author: 'kimeryq',
    featured: true,
    createdAt: '2025-07-02',
    preview: '/skins/pink-sakura/preview.jpg',
    full: '/skins/pink-sakura/full.jpg',
  },
  {
    slug: 'fortune-god',
    category: 'pop-culture',
    platform: 'both',
    resolution: '1400x787',
    format: 'JPEG',
    fileSize: '241 KB',
    author: 'Fei-Away',
    authorUrl: 'https://github.com/Fei-Away',
    featured: true,
    createdAt: '2025-07-03',
    preview: '/skins/fortune-god/preview.jpg',
    full: '/skins/fortune-god/full.jpg',
  },
  {
    slug: 'red-sci-fi',
    category: 'sci-fi',
    platform: 'both',
    resolution: '1400x780',
    format: 'JPEG',
    fileSize: '114 KB',
    author: 'Fei-Away',
    authorUrl: 'https://github.com/Fei-Away',
    featured: true,
    createdAt: '2025-07-04',
    preview: '/skins/red-sci-fi/preview.jpg',
    full: '/skins/red-sci-fi/full.jpg',
  },
  {
    slug: 'green-leaf',
    category: 'nature',
    platform: 'both',
    resolution: '1400x875',
    format: 'JPEG',
    fileSize: '164 KB',
    author: 'Fei-Away',
    authorUrl: 'https://github.com/Fei-Away',
    featured: true,
    createdAt: '2025-07-05',
    preview: '/skins/green-leaf/preview.jpg',
    full: '/skins/green-leaf/full.jpg',
  },
  {
    slug: 'enfp-creative',
    category: 'anime',
    platform: 'both',
    resolution: '1400x787',
    format: 'JPEG',
    fileSize: '225 KB',
    author: 'Fei-Away',
    authorUrl: 'https://github.com/Fei-Away',
    featured: true,
    createdAt: '2025-07-06',
    preview: '/skins/enfp-creative/preview.jpg',
    full: '/skins/enfp-creative/full.jpg',
  },
  {
    slug: 'purple-butterfly',
    category: 'pop-culture',
    platform: 'both',
    resolution: '1400x875',
    format: 'JPEG',
    fileSize: '266 KB',
    author: 'Fei-Away',
    authorUrl: 'https://github.com/Fei-Away',
    featured: false,
    createdAt: '2025-07-07',
    preview: '/skins/purple-butterfly/preview.jpg',
    full: '/skins/purple-butterfly/full.jpg',
  },
  {
    slug: 'cyan-miku',
    category: 'anime',
    platform: 'both',
    resolution: '1400x787',
    format: 'JPEG',
    fileSize: '232 KB',
    author: 'Fei-Away',
    authorUrl: 'https://github.com/Fei-Away',
    featured: false,
    createdAt: '2025-07-08',
    preview: '/skins/cyan-miku/preview.jpg',
    full: '/skins/cyan-miku/full.jpg',
  },
  {
    slug: 'stage-dark-gold',
    category: 'dark',
    platform: 'both',
    resolution: '1400x875',
    format: 'JPEG',
    fileSize: '213 KB',
    author: 'Fei-Away',
    authorUrl: 'https://github.com/Fei-Away',
    featured: false,
    createdAt: '2025-07-09',
    preview: '/skins/stage-dark-gold/preview.jpg',
    full: '/skins/stage-dark-gold/full.jpg',
  },
];

export function getSkinBySlug(slug: string): Skin | undefined {
  return skins.find((s) => s.slug === slug);
}

export function getSkinsByCategory(category: SkinCategory): Skin[] {
  return skins.filter((s) => s.category === category);
}

export function getFeaturedSkins(): Skin[] {
  return skins.filter((s) => s.featured);
}

export function getAllSkinSlugs(): string[] {
  return skins.map((s) => s.slug);
}
