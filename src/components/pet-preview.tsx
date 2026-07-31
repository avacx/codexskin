'use client';

import { useState } from 'react';
import Image from 'next/image';

const ACTIONS = [
  'idle',
  'waving',
  'running-right',
  'waiting',
  'review',
] as const;

export function PetPreview({
  slug,
  name,
  localPreview,
  actionLabels,
}: {
  slug: string;
  name: string;
  localPreview: string;
  actionLabels: Record<string, string>;
}) {
  const [active, setActive] = useState<string>('idle');
  const [remoteError, setRemoteError] = useState<Set<string>>(new Set());

  const remoteUrl = `https://codexpet.top/assets/previews/${slug}/webp/${active}.webp`;
  const useRemote = !remoteError.has(active);

  return (
    <div className="space-y-4">
      <div className="border-border bg-muted/30 flex items-center justify-center rounded-2xl border p-8">
        {useRemote ? (
          <Image
            src={remoteUrl}
            alt={`${name} - ${active}`}
            width={192}
            height={208}
            unoptimized
            className="object-contain"
            onError={() => setRemoteError((prev) => new Set(prev).add(active))}
          />
        ) : (
          <Image
            src={localPreview}
            alt={name}
            width={192}
            height={208}
            className="object-contain"
          />
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {ACTIONS.map((action) => (
          <button
            key={action}
            onClick={() => setActive(action)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              active === action
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground hover:border-primary/50'
            }`}
          >
            {actionLabels[action] || action}
          </button>
        ))}
      </div>
    </div>
  );
}
