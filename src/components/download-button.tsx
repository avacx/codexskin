'use client';

import { Download } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function DownloadButton({
  href,
  fileSize,
}: {
  href: string;
  fileSize: string;
}) {
  const t = useTranslations('gallery');

  return (
    <a
      href={href}
      download
      className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}
    >
      <Download className="h-5 w-5" />
      {t('gallery.download_free')}
      <span className="text-xs opacity-70">({fileSize})</span>
    </a>
  );
}
