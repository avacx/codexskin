import Image from 'next/image';

import { Link } from '@/core/i18n/navigation';
import { Badge } from '@/components/ui/badge';

export function SkinCard({
  slug,
  title,
  categoryLabel,
  preview,
}: {
  slug: string;
  title: string;
  categoryLabel: string;
  preview: string;
}) {
  return (
    <Link
      href={`/skins/${slug}`}
      className="group relative block overflow-hidden rounded-2xl border border-border/50 bg-card transition-all hover:border-border hover:shadow-lg"
    >
      <div className="relative aspect-video overflow-hidden">
        <Image
          src={preview}
          alt={title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute bottom-0 left-0 right-0 translate-y-2 p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <Badge variant="secondary" className="mt-1">
            {categoryLabel}
          </Badge>
        </div>
      </div>
    </Link>
  );
}
