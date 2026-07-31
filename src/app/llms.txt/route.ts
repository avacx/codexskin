import { getCatalogStats } from '@/data/catalog';

import { envConfigs } from '@/config';

export const revalidate = 3600;

export async function GET() {
  const { app_url, app_name, app_description } = envConfigs;
  const stats = getCatalogStats();

  const lines: string[] = [
    `# ${app_name}`,
    '',
    `> ${app_description}`,
    '',
    `${stats.totalSkins} free Codex skins and ${stats.totalPets} free Codex pets available.`,
    '',
    '## Pages',
    '',
    `- [Home](${app_url}): Free Codex skins and pets gallery`,
    `- [Skins](${app_url}/skins): Browse and download ${stats.totalSkins}+ free Codex themes`,
    `- [Pets](${app_url}/pets): Browse and install ${stats.totalPets}+ free Codex desktop pets`,
    `- [Install Guide](${app_url}/install-guide): How to install skins and pets`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
