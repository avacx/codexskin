#!/usr/bin/env node

/**
 * Import DreamSkin themes from the local dreamskin-themes repository.
 * Generates: src/data/generated/skins.json + public/catalog/skins/<slug>.webp
 */
import { execSync } from 'child_process';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'fs';
import { join, resolve } from 'path';

const SOURCE_DIR =
  process.env.DREAMSKIN_SOURCE_DIR ||
  '/Users/jasoyan/Documents/web/dreamskin-themes';
const PROJECT_ROOT = resolve(import.meta.dirname, '..');
const OUTPUT_JSON = join(PROJECT_ROOT, 'src/data/generated/skins.json');
const THUMB_DIR = join(PROJECT_ROOT, 'public/catalog/skins');

mkdirSync(join(PROJECT_ROOT, 'src/data/generated'), { recursive: true });
mkdirSync(THUMB_DIR, { recursive: true });

function slugify(text) {
  const ascii = text
    .toString()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 60);
  return ascii || 'theme';
}

function parseFileSize(str) {
  if (!str) return '';
  const match = str.match(/([\d.]+)\s*(KiB|MiB|GiB|KB|MB|GB|B)/i);
  if (!match) return str;
  const val = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  if (unit === 'KIB' || unit === 'KB')
    return val >= 1024
      ? `${(val / 1024).toFixed(1)} MB`
      : `${Math.round(val)} KB`;
  if (unit === 'MIB' || unit === 'MB') return `${val.toFixed(1)} MB`;
  if (unit === 'GIB' || unit === 'GB') return `${val.toFixed(1)} GB`;
  return str;
}

function guessCategory(themeJson, title) {
  const lower = (
    title +
    ' ' +
    (themeJson?.brandSubtitle || '') +
    ' ' +
    (themeJson?.tagline || '')
  ).toLowerCase();
  if (
    /anime|动漫|初音|miku|雷姆|洛天依|sakura|樱|rem|二次元|cosplay/.test(lower)
  )
    return 'anime';
  if (/sci-fi|科幻|机甲|赛博|neon|霓虹|cyber|mecha|星穹|机关/.test(lower))
    return 'sci-fi';
  if (
    /nature|自然|山水|森林|海|花|leaf|sunrise|sunset|风景|cloud|ocean|coast|湖/.test(
      lower
    )
  )
    return 'nature';
  if (/goth|暗黑|dark|skull|cathedral|horror|深渊|血/.test(lower))
    return 'gothic';
  if (/minimal|极简|mono|simple|clean|pure/.test(lower)) return 'minimal';
  if (/abstract|抽象|art|creative|律动/.test(lower)) return 'abstract';
  if (
    /pop|流行|文化|game|游戏|悟空|火影|漫威|marvel|comic|idol|偶像/.test(lower)
  )
    return 'pop-culture';
  if (/dark|暗|夜|night|黑金|noir/.test(lower)) return 'dark';
  return 'pop-culture';
}

async function extractThumb(zipPath, slug) {
  const outPath = join(THUMB_DIR, `${slug}.webp`);
  if (existsSync(outPath)) return true;

  const sharp = (await import('sharp')).default;
  const { exec } = await import('child_process');
  const { promisify } = await import('util');
  const execAsync = promisify(exec);
  const tmpDir = join(PROJECT_ROOT, '.tmp-skin-extract');

  try {
    mkdirSync(tmpDir, { recursive: true });
    await execAsync(
      `unzip -o -j "${zipPath}" "background.*" -d "${tmpDir}" 2>/dev/null || true`
    );

    const files = readdirSync(tmpDir).filter((f) =>
      /^background\.(jpg|jpeg|png|webp)$/i.test(f)
    );
    if (files.length === 0) return false;

    const imgPath = join(tmpDir, files[0]);
    await sharp(imgPath)
      .resize(640, 360, { fit: 'cover' })
      .webp({ quality: 75 })
      .toFile(outPath);

    return true;
  } catch {
    return false;
  } finally {
    try {
      execSync(`rm -rf "${tmpDir}"`);
    } catch {}
  }
}

async function extractZipJson(zipPath, filename) {
  const { exec } = await import('child_process');
  const { promisify } = await import('util');
  const execAsync = promisify(exec);

  try {
    const { stdout } = await execAsync(
      `unzip -p "${zipPath}" "${filename}" 2>/dev/null`
    );
    return JSON.parse(stdout);
  } catch {
    return null;
  }
}

async function main() {
  const manifestPath = join(SOURCE_DIR, 'manifest.json');
  if (!existsSync(manifestPath)) {
    console.error(`Manifest not found: ${manifestPath}`);
    process.exit(1);
  }

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const packagesDir = join(SOURCE_DIR, 'packages');

  const results = [];
  let success = 0;
  let skipped = 0;
  let failed = 0;

  const slugSet = new Set();

  for (const entry of manifest) {
    const { title, author, summary, versionId, downloadUrl } = entry;
    const version = summary?.[0] || '1.0.0';
    const license = summary?.[1] || 'Unknown';
    const fileSize = parseFileSize(summary?.[2] || '');
    const downloadCount = parseInt(summary?.[3] || '0', 10) || 0;

    const versionSuffix = versionId.replace('ver_', '').slice(-8);
    let slug = `${slugify(title)}-${versionSuffix}`;
    if (slugSet.has(slug)) {
      slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
    }
    slugSet.add(slug);

    // Find the zip file
    const zipFiles = readdirSync(packagesDir).filter((f) =>
      f.includes(`__${versionId}.zip`)
    );
    if (zipFiles.length === 0) {
      console.warn(`  SKIP: No zip for "${title}" (${versionId})`);
      skipped++;
      continue;
    }

    const zipPath = join(packagesDir, zipFiles[0]);

    // Extract theme.json for metadata
    const themeJson = await extractZipJson(zipPath, 'theme.json');
    const zipManifest = await extractZipJson(zipPath, 'manifest.json');

    // Generate thumbnail
    const thumbOk = await extractThumb(zipPath, slug);
    if (!thumbOk) {
      console.warn(`  FAIL: No background image in "${title}"`);
      failed++;
      continue;
    }

    const skin = {
      slug,
      title: themeJson?.name || title,
      description: themeJson?.tagline || themeJson?.brandSubtitle || '',
      category: guessCategory(themeJson, title),
      appearance: themeJson?.appearance || 'unknown',
      platforms: zipManifest?.platforms || ['macos'],
      version,
      minClientVersion: zipManifest?.minClientVersion || '',
      fileSize,
      downloadCount,
      author: zipManifest?.publisher?.displayName || author,
      authorUrl: '',
      license,
      themeId: zipManifest?.themeId || themeJson?.id || '',
      versionId,
      preview: `/catalog/skins/${slug}.webp`,
      downloadUrl,
      featured: downloadCount >= 500,
      source: 'dreamskin',
      createdAt: zipManifest?.createdAt || '',
    };

    results.push(skin);
    success++;
    process.stdout.write(`\r  Imported ${success}/${manifest.length}...`);
  }

  // Sort by download count descending
  results.sort((a, b) => b.downloadCount - a.downloadCount);

  writeFileSync(OUTPUT_JSON, JSON.stringify(results, null, 2));

  console.log(`\n\nDreamSkin import complete:`);
  console.log(`  Success: ${success}`);
  console.log(`  Skipped: ${skipped}`);
  console.log(`  Failed:  ${failed}`);
  console.log(`  Output:  ${OUTPUT_JSON}`);
  console.log(`  Thumbs:  ${THUMB_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
