'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

import { cn } from '@/lib/utils';

export function CopyCommandButton({
  command,
  className,
}: {
  command: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={cn('group relative', className)}>
      <pre className="border-border bg-muted/50 overflow-x-auto rounded-xl border p-4 pr-12 text-xs leading-relaxed">
        <code>{command}</code>
      </pre>
      <button
        onClick={handleCopy}
        className="border-border bg-background text-muted-foreground hover:text-foreground absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg border transition-colors"
        aria-label="Copy command"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}
