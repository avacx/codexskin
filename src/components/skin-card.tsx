import Image from 'next/image';
import { Download } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { Badge } from '@/components/ui/badge';

export function SkinCard({
  slug,
  title,
  author,
  appearance,
  platforms,
  downloadCount,
  preview,
}: {
  slug: string;
  title: string;
  author: string;
  appearance: string;
  platforms: string[];
  downloadCount: number;
  preview: string;
}) {
  return (
    <Link
      href={`/skins/${slug}`}
      className="group border-border/50 bg-card hover:border-border relative block overflow-hidden rounded-2xl border transition-all hover:shadow-lg"
    >
      <div className="relative aspect-video overflow-hidden">
        <Image
          src={preview}
          alt={title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <div className="absolute top-2 left-2 flex gap-1">
          <Badge className="bg-emerald-500/90 text-[10px] text-white">
            Free
          </Badge>
          {appearance !== 'unknown' && (
            <Badge variant="secondary" className="text-[10px] backdrop-blur-sm">
              {appearance === 'light' ? '☀️ Light' : '🌙 Dark'}
            </Badge>
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute right-0 bottom-0 left-0 translate-y-2 p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <h3 className="truncate text-sm font-semibold text-white">{title}</h3>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-xs text-white/70">{author}</span>
            {downloadCount > 0 && (
              <span className="flex items-center gap-1 text-xs text-white/70">
                <Download className="h-3 w-3" />
                {downloadCount.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="p-3">
        <h3 className="truncate text-sm font-medium">{title}</h3>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-muted-foreground text-xs">{author}</span>
          <div className="flex gap-1">
            {platforms.map((p) => (
              <span key={p} className="text-muted-foreground text-[10px]">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
