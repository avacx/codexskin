import { getTranslations } from 'next-intl/server';

import { SiteHeader } from '@/components/site-header';

export async function Header() {
  const t = await getTranslations('gallery');

  const navLinks = [
    { href: '/skins', label: t('nav.skins') },
    { href: '/pets', label: t('nav.pets') },
    { href: '/install-guide', label: t('nav.install') },
  ];

  return <SiteHeader navLinks={navLinks} publicMode />;
}
