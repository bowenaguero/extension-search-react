'use client';

import { ThemeToggle } from '@/components/common/ThemeToggle';
import ResultsPanel from '@/components/results/ResultsPanel';
import LookupStatus from '@/components/search/LookupStatus';
import SearchPanel from '@/components/search/SearchPanel';
import { siteConfig } from '@/config/site';
import { useExtensionLookup } from '@/hooks/useExtensionLookup';

export default function Home() {
  const lookup = useExtensionLookup();
  const { ids, results, loading, error, overLimit } = lookup;

  return (
    <>
      <ThemeToggle />
      <main className="mx-auto flex min-h-dvh max-w-[1600px] flex-col px-4 pb-8 md:h-dvh md:px-10 md:pb-12">
        <h1 className="pt-16 pb-8 text-center text-2xl font-bold md:py-12 md:text-5xl">
          {siteConfig.name}
        </h1>
        <div className="flex min-h-0 flex-1 flex-col gap-6 md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] lg:gap-8">
          <SearchPanel
            loading={loading}
            overLimit={overLimit}
            ids={ids}
            text={lookup.text}
            setText={lookup.setText}
            onClear={lookup.clearInput}
            onSubmit={lookup.submit}
          />
          <LookupStatus
            loading={loading}
            idCount={ids.length}
            overLimit={overLimit}
          />
          <ResultsPanel
            results={results}
            loading={loading}
            error={error}
            onClear={lookup.clearResults}
          />
        </div>
      </main>
    </>
  );
}
