import type {
  CatalogPet,
  CatalogSkin,
  PetCategory,
  PetCollection,
} from './catalog-types';
import { skins as manualSkins } from './skins';

import generatedSkinsJson from './generated/skins.json';
import generatedPetsJson from './generated/pets.json';
import generatedPetCategoriesJson from './generated/pet-categories.json';
import generatedPetCollectionsJson from './generated/pet-collections.json';

const generatedSkins = generatedSkinsJson as CatalogSkin[];
const generatedPets = generatedPetsJson as CatalogPet[];
const petCategories = generatedPetCategoriesJson as PetCategory[];
const petCollections = generatedPetCollectionsJson as PetCollection[];

const MANUAL_SKIN_META: Record<
  string,
  { title: string; description: string }
> = {
  'gothic-cathedral': {
    title: 'Gothic Cathedral',
    description:
      'A dark gothic cathedral interior with stained glass and dramatic lighting.',
  },
  'pink-sakura': {
    title: 'Pink Sakura',
    description:
      'Soft pink cherry blossom scene with anime-style illustration.',
  },
  'fortune-god': {
    title: 'Fortune God',
    description: 'Festive Chinese fortune god theme with red and gold tones.',
  },
  'red-sci-fi': {
    title: 'Red Sci-Fi',
    description: 'Futuristic red-toned sci-fi interface with glowing elements.',
  },
  'green-leaf': {
    title: 'Green Leaf',
    description: 'Calming nature theme with lush green foliage and soft light.',
  },
  'enfp-creative': {
    title: 'ENFP Creative',
    description:
      'Vibrant anime-style creative theme with colorful personality.',
  },
  'purple-butterfly': {
    title: 'Purple Butterfly',
    description:
      'Ethereal purple butterfly theme with fantasy-inspired aesthetics.',
  },
  'cyan-miku': {
    title: 'Cyan Miku',
    description:
      'Hatsune Miku fan theme with signature cyan and teal color palette.',
  },
  'stage-dark-gold': {
    title: 'Stage Dark Gold',
    description:
      'Elegant dark stage theme with golden accent lighting and theatrical ambiance.',
  },
};

function mergeManualSkins(): CatalogSkin[] {
  const genSlugs = new Set(generatedSkins.map((s) => s.slug));
  const converted: CatalogSkin[] = manualSkins
    .filter((s) => !genSlugs.has(s.slug))
    .map((s) => {
      const meta = MANUAL_SKIN_META[s.slug];
      return {
        slug: s.slug,
        title: meta?.title || s.slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        description: meta?.description || '',
        category: s.category,
        appearance: 'dark' as const,
        platforms: s.platform === 'both' ? ['macos', 'windows'] : [s.platform],
        version: '1.0.0',
        minClientVersion: '',
        fileSize: s.fileSize,
        downloadCount: 0,
        author: s.author,
        authorUrl: s.authorUrl || '',
        license: 'MIT',
        themeId: '',
        versionId: '',
        preview: s.preview,
        downloadUrl: s.full,
        featured: s.featured,
        source: 'manual' as const,
        createdAt: s.createdAt,
      };
    });
  return [...converted, ...generatedSkins];
}

let _allSkins: CatalogSkin[] | null = null;

export function getAllSkins(): CatalogSkin[] {
  if (!_allSkins) _allSkins = mergeManualSkins();
  return _allSkins;
}

export function getSkinBySlug(slug: string): CatalogSkin | undefined {
  return getAllSkins().find((s) => s.slug === slug);
}

export function getFeaturedSkins(): CatalogSkin[] {
  return getAllSkins().filter((s) => s.featured);
}

export function getAllSkinSlugs(): string[] {
  return getAllSkins().map((s) => s.slug);
}

export function getAllPets(): CatalogPet[] {
  return generatedPets;
}

export function getPetBySlug(slug: string): CatalogPet | undefined {
  return generatedPets.find((p) => p.slug === slug);
}

export function getAllPetSlugs(): string[] {
  return generatedPets.map((p) => p.slug);
}

export function getPetCategories(): PetCategory[] {
  return petCategories;
}

export function getPetCollections(): PetCollection[] {
  return petCollections;
}

export function getCatalogStats() {
  return {
    totalSkins: getAllSkins().length,
    totalPets: generatedPets.length,
    totalResources: getAllSkins().length + generatedPets.length,
  };
}
