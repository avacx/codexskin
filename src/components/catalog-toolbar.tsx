'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';

import { cn } from '@/lib/utils';

export interface FilterOption {
  value: string;
  label: string;
}

export function CatalogToolbar({
  searchPlaceholder,
  filters,
  sortOptions,
  resultCount,
  resultLabel,
}: {
  searchPlaceholder: string;
  filters: {
    key: string;
    label: string;
    options: FilterOption[];
  }[];
  sortOptions: FilterOption[];
  resultCount: number;
  resultLabel: string;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [inputValue, setInputValue] = useState(
    searchParams.get('q') || ''
  );
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    setInputValue(searchParams.get('q') || '');
  }, [searchParams]);

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (!value || value === 'all') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      if (key !== 'page') params.delete('page');
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [searchParams, router, pathname]
  );

  const handleSearchChange = useCallback(
    (val: string) => {
      setInputValue(val);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        updateParam('q', val);
      }, 300);
    },
    [updateParam]
  );

  const activeFilters = filters.map((f) => ({
    ...f,
    active: searchParams.get(f.key) || 'all',
  }));

  const clearAll = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setInputValue('');
    router.push(pathname, { scroll: false });
  }, [router, pathname]);

  const hasActive =
    inputValue ||
    activeFilters.some((f) => f.active !== 'all') ||
    searchParams.get('sort');

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <input
            type="search"
            placeholder={searchPlaceholder}
            value={inputValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="border-border bg-background placeholder:text-muted-foreground focus:border-primary h-10 w-full rounded-xl border pr-4 pl-10 text-sm transition-colors outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          {sortOptions.length > 0 && (
            <select
              value={searchParams.get('sort') || ''}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="border-border bg-background h-10 rounded-xl border px-3 text-sm outline-none"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
          {hasActive && (
            <button
              onClick={clearAll}
              className="border-border bg-background text-muted-foreground hover:text-foreground flex h-10 items-center gap-1 rounded-xl border px-3 text-sm"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {filters.map((filter) => {
        const active = searchParams.get(filter.key) || 'all';
        return (
          <div key={filter.key} className="flex flex-wrap gap-1.5">
            <button
              onClick={() => updateParam(filter.key, 'all')}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                active === 'all'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground hover:border-primary/50'
              )}
            >
              {filter.label}
            </button>
            {filter.options.map((opt) => (
              <button
                key={opt.value}
                onClick={() =>
                  updateParam(
                    filter.key,
                    active === opt.value ? 'all' : opt.value
                  )
                }
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  active === opt.value
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-muted-foreground hover:border-primary/50'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        );
      })}

      <p className="text-muted-foreground text-sm">
        {resultCount} {resultLabel}
      </p>
    </div>
  );
}
