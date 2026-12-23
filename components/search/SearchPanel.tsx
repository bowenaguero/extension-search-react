'use client';

import ExtensionIdEditor from './ExtensionIdEditor';
import SearchActions from './SearchActions';
import SearchStatus from './SearchStatus';
import ThemeToggle from '@/components/theme/ThemeToggle';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';
import type { useExtensionLookup } from '@/hooks/useExtensionLookup';
import { Search, X } from 'lucide-react';

interface SearchPanelProps {
  lookup: ReturnType<typeof useExtensionLookup>;
}

function lookupLabel(count: number) {
  if (count === 0) return 'Look up extensions';
  return `Look up ${count} ${count === 1 ? 'extension' : 'extensions'}`;
}

export default function SearchPanel({ lookup }: SearchPanelProps) {
  const { text, ids, overLimit, loading } = lookup;

  return (
    <section
      aria-label="Extension IDs"
      className="flex flex-col gap-4 border-b bg-card p-4 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0 lg:p-6"
    >
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl leading-tight font-semibold tracking-tight">
            {siteConfig.name}
          </h1>
          <p className="mt-1 text-sm text-pretty text-muted-foreground">
            Paste extension IDs to see what they are.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-2">
        <ExtensionIdEditor
          value={text}
          onChange={lookup.setText}
          readOnly={loading}
          invalid={overLimit}
        />
        <SearchActions
          ids={ids}
          hasText={text.length > 0}
          disabled={loading}
          onLoadText={lookup.setText}
          onClear={() => {
            lookup.clearInput();
            lookup.clearResults();
          }}
        />
      </div>

      <div>
        <SearchStatus
          text={text}
          idCount={ids.length}
          overLimit={overLimit}
          error={lookup.error}
        />
        {loading ? (
          <Button
            variant="outline"
            onClick={lookup.clearResults}
            className="h-12 w-full text-base"
          >
            <X aria-hidden="true" />
            Cancel
          </Button>
        ) : (
          <Button
            onClick={lookup.submit}
            disabled={ids.length === 0 || overLimit}
            className="h-12 w-full text-base"
          >
            <Search aria-hidden="true" />
            {lookupLabel(ids.length)}
          </Button>
        )}
      </div>

      <a
        href="https://github.com/bowenaguero/extension-search-react"
        target="_blank"
        rel="noreferrer"
        className="hidden self-start rounded-sm text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground lg:inline"
      >
        View the code on GitHub
      </a>
    </section>
  );
}
