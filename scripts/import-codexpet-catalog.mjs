#!/usr/bin/env node

/**
 * Import Codex Pet assets from the local codexpet-assets repository.
 * Generates: src/data/generated/pets.json, pet-categories.json, pet-collections.json
 *            + public/catalog/pets/<slug>.webp
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';

const SOURCE_DIR =
  process.env.CODEXPET_SOURCE_DIR ||
  '/Users/jasoyan/Documents/web/codexpet-assets';
const PROJECT_ROOT = resolve(import.meta.dirname, '..');
const OUTPUT_DIR = join(PROJECT_ROOT, 'src/data/generated');
const THUMB_DIR = join(PROJECT_ROOT, 'public/catalog/pets');

mkdirSync(OUTPUT_DIR, { recursive: true });
mkdirSync(THUMB_DIR, { recursive: true });

async function extractFirstFrame(spritePath, slug) {
  const outPath = join(THUMB_DIR, `${slug}.webp`);
  if (existsSync(outPath)) return true;

  try {
    const sharp = (await import('sharp')).default;
    await sharp(spritePath)
      .extract({ left: 0, top: 0, width: 192, height: 208 })
      .webp({ quality: 85, nearLossless: true })
      .toFile(outPath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const petsJsonPath = join(SOURCE_DIR, 'pets.json');
  const categoriesJsonPath = join(SOURCE_DIR, 'categories.json');
  const collectionsJsonPath = join(SOURCE_DIR, 'collections.json');

  if (!existsSync(petsJsonPath)) {
    console.error(`pets.json not found: ${petsJsonPath}`);
    process.exit(1);
  }

  const petsData = JSON.parse(readFileSync(petsJsonPath, 'utf8'));
  const categoriesData = existsSync(categoriesJsonPath)
    ? JSON.parse(readFileSync(categoriesJsonPath, 'utf8'))
    : [];
  const collectionsData = existsSync(collectionsJsonPath)
    ? JSON.parse(readFileSync(collectionsJsonPath, 'utf8'))
    : [];

  const results = [];
  let success = 0;
  let skipped = 0;
  let failed = 0;

  for (const pet of petsData) {
    const {
      slug,
      name,
      localized_names,
      author,
      author_handle,
      author_url,
      primary_category,
      collections,
      license,
      description,
      spriteVersionNumber,
    } = pet;

    const spritePath = join(SOURCE_DIR, 'pets', slug, 'spritesheet.webp');
    if (!existsSync(spritePath)) {
      console.warn(`  SKIP: No spritesheet for "${name}" (${slug})`);
      skipped++;
      continue;
    }

    const thumbOk = await extractFirstFrame(spritePath, slug);
    if (!thumbOk) {
      console.warn(`  FAIL: Could not extract frame for "${name}" (${slug})`);
      failed++;
      continue;
    }

    const macCmd = `curl -fsSL https://raw.githubusercontent.com/legeling/awesome-codex-pet/main/scripts/install-pet.sh | bash -s -- ${slug}`;
    const winCmd = `powershell -NoProfile -ExecutionPolicy Bypass -Command "iwr -UseB https://raw.githubusercontent.com/legeling/awesome-codex-pet/main/scripts/install-pet.ps1 | iex; Install-CodexPet ${slug}"`;

    results.push({
      slug,
      name,
      localizedNames: localized_names || {},
      description: description || '',
      author: author || '',
      authorHandle: author_handle || '',
      authorUrl: author_url || '',
      category: primary_category || 'Others',
      collections: collections || [],
      license: license || 'Unknown',
      spriteVersionNumber: spriteVersionNumber || 1,
      preview: `/catalog/pets/${slug}.webp`,
      sourceUrl: `https://codexpet.top/pets/${slug}`,
      installCommandMac: macCmd,
      installCommandWindows: winCmd,
    });

    success++;
    process.stdout.write(`\r  Imported ${success}/${petsData.length}...`);
  }

  // Sort by name
  results.sort((a, b) => a.name.localeCompare(b.name));

  writeFileSync(
    join(OUTPUT_DIR, 'pets.json'),
    JSON.stringify(results, null, 2)
  );

  // Process categories
  const cats = categoriesData.map((c) => ({
    slug: c.slug,
    name: c.name,
    label: c.label || {},
    description: c.description || {},
    discoverable: c.discoverable !== false,
  }));
  writeFileSync(
    join(OUTPUT_DIR, 'pet-categories.json'),
    JSON.stringify(cats, null, 2)
  );

  // Process collections
  const colls = collectionsData.map((c) => ({
    slug: c.slug,
    kind: c.kind || 'franchise',
    title: c.title || {},
    description: c.description || {},
    featured: c.featured || false,
    coverPets: c.cover_pets || [],
  }));
  writeFileSync(
    join(OUTPUT_DIR, 'pet-collections.json'),
    JSON.stringify(colls, null, 2)
  );

  console.log(`\n\nCodex Pet import complete:`);
  console.log(
    `  Pets:       ${success} imported, ${skipped} skipped, ${failed} failed`
  );
  console.log(`  Categories: ${cats.length}`);
  console.log(`  Collections: ${colls.length}`);
  console.log(`  Thumbs:     ${THUMB_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
