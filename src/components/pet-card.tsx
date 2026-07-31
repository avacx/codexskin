import Image from 'next/image';

import { Link } from '@/core/i18n/navigation';
import { Badge } from '@/components/ui/badge';

export function PetCard({
  slug,
  name,
  author,
  category,
  spriteVersion,
  preview,
}: {
  slug: string;
  name: string;
  author: string;
  category: string;
  spriteVersion: number;
  preview: string;
}) {
  return (
    <Link
      href={`/pets/${slug}`}
      className="group border-border/50 bg-card hover:border-border flex flex-col items-center rounded-2xl border p-4 transition-all hover:shadow-lg"
    >
      <div className="relative mb-3 flex h-32 w-32 items-center justify-center">
        <Image
          src={preview}
          alt={name}
          width={96}
          height={104}
          className="object-contain transition-transform duration-300 group-hover:scale-110"
          sizes="96px"
        />
      </div>
      <h3 className="text-sm font-semibold">{name}</h3>
      <p className="text-muted-foreground text-xs">{author}</p>
      <div className="mt-2 flex items-center gap-1.5">
        <Badge variant="secondary" className="text-[10px]">
          {category}
        </Badge>
        <Badge variant="outline" className="text-[10px]">
          v{spriteVersion}
        </Badge>
        <Badge className="bg-emerald-500/10 text-[10px] text-emerald-600">
          Free
        </Badge>
      </div>
    </Link>
  );
}
