import type {
  CatalogPet,
  CatalogSkin,
  PetCategory,
  PetCollection,
} from './catalog-types';

import generatedSkinsJson from './generated/skins.json';
import generatedPetsJson from './generated/pets.json';
import generatedPetCategoriesJson from './generated/pet-categories.json';
import generatedPetCollectionsJson from './generated/pet-collections.json';

const allSkins = generatedSkinsJson as CatalogSkin[];
const generatedPets = generatedPetsJson as CatalogPet[];
const petCategories = generatedPetCategoriesJson as PetCategory[];
const petCollections = generatedPetCollectionsJson as PetCollection[];

export function getAllSkins(): CatalogSkin[] {
  return allSkins;
}

export function getSkinBySlug(slug: string): CatalogSkin | undefined {
  return allSkins.find((s) => s.slug === slug);
}

export function getFeaturedSkins(): CatalogSkin[] {
  return [...allSkins]
    .sort((a, b) => b.downloadCount - a.downloadCount)
    .slice(0, 8);
}

export function getAllSkinSlugs(): string[] {
  return allSkins.map((s) => s.slug);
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
    totalSkins: allSkins.length,
    totalPets: generatedPets.length,
    totalResources: allSkins.length + generatedPets.length,
  };
}
