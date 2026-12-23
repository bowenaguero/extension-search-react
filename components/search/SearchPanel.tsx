'use client';

import ExtensionIdEditor from './ExtensionIdEditor';
import LookupProgress from './LookupProgress';
import SearchActions from './SearchActions';
import SearchStatus from './SearchStatus';
import BrandMark from '@/components/brand/BrandMark';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';
import type { useExtensionLookup } from '@/hooks/useExtensionLookup';
import { Search } from 'lucide-react';
import dynamic from 'next/dynamic';

const NetworkBackground = dynamic(
  () => import('@/components/background/NetworkBackground'),
  { ssr: false },
);

interface SearchPanelProps {
  lookup: ReturnType<typeof useExtensionLookup>;
}

export default function SearchPanel({ lookup }: SearchPanelProps) {
  const {
    text,
    setText,
    ids,
    overLimit,
    loading,
    error,
    submit,
    clearInput,
    clearResults,
  } = lookup;

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <NetworkBackground />
      <main className="relative flex flex-1 flex-col items-center justify-center px-4 pt-[4.4rem] pb-8 text-center">
        <h1 className="mb-6 flex items-center justify-center gap-3 font-mono text-3xl font-bold tracking-tight text-balance sm:text-4xl md:gap-4 md:text-6xl">
          <BrandMark className="size-[0.9em]" />
          {siteConfig.name}
        </h1>
        <div className="flex w-full max-w-[340px] flex-col items-center gap-4 sm:max-w-[400px] md:max-w-[500px]">
          <ExtensionIdEditor
            value={text}
            onChange={setText}
            readOnly={loading}
            invalid={overLimit}
          />
          {loading ? (
            <LookupProgress count={ids.length} onCancel={clearResults} />
          ) : (
            <>
              <SearchActions
                ids={ids}
                hasText={text.length > 0}
                onLoadText={setText}
                onClear={clearInput}
              />
              {ids.length > 0 && (
                <Button onClick={submit} disabled={overLimit} className="h-11">
                  <Search aria-hidden="true" />
                  {`Look up ${ids.length} ${ids.length === 1 ? 'extension' : 'extensions'}`}
                </Button>
              )}
              <SearchStatus
                text={text}
                idCount={ids.length}
                overLimit={overLimit}
                error={error}
              />
            </>
          )}
        </div>
      </main>
      <footer className="relative px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-sm">
        <a
          href="https://github.com/bowenaguero/extension-search-react"
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center rounded-sm px-3 text-gray-200 underline underline-offset-4 hover:text-white focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:outline-none"
        >
          GitHub
        </a>
      </footer>
    </div>
  );
}
