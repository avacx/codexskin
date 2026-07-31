export interface CatalogSkin {
  slug: string;
  title: string;
  description: string;
  category: string;
  appearance: 'light' | 'dark' | 'unknown';
  platforms: string[];
  version: string;
  minClientVersion: string;
  fileSize: string;
  downloadCount: number;
  author: string;
  authorUrl: string;
  license: string;
  themeId: string;
  versionId: string;
  preview: string;
  downloadUrl: string;
  featured: boolean;
  source: 'manual' | 'dreamskin';
  createdAt: string;
}

export interface CatalogPet {
  slug: string;
  name: string;
  localizedNames: Record<string, string>;
  description: string;
  author: string;
  authorHandle: string;
  authorUrl: string;
  category: string;
  collections: string[];
  license: string;
  spriteVersionNumber: number;
  preview: string;
  sourceUrl: string;
  installCommandMac: string;
  installCommandWindows: string;
}

export interface PetCategory {
  slug: string;
  name: string;
  label: Record<string, string>;
  description: Record<string, string>;
  discoverable?: boolean;
}

export interface PetCollection {
  slug: string;
  kind: string;
  title: Record<string, string>;
  description: Record<string, string>;
  featured: boolean;
  coverPets: string[];
}
