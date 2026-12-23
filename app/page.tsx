'use client';

import { ThemeToggle } from '@/components/common/ThemeToggle';
import ResultsPanel from '@/components/results/ResultsPanel';
import LookupStatus from '@/components/search/LookupStatus';
import SearchPanel from '@/components/search/SearchPanel';
import { siteConfig } from '@/config/site';
import { useExtensionLookup } from '@/hooks/useExtensionLookup';

export default function Home() {
  const lookup = useExtensionLookup();
  const { ids, results, loading, error } = lookup;

  return (
    <>
      <ThemeToggle />
      <div className="flex h-screen flex-col items-center justify-center">
        <div className="flex h-[20%] flex-col items-center justify-center gap-2">
          <h1 className="text-2xl font-bold md:text-5xl">{siteConfig.name}</h1>
        </div>
        <div className="flex h-[80%] w-full flex-grow flex-col items-center justify-center gap-8 pb-18 md:flex-row">
          <SearchPanel
            hiddenOnMobile={loading || results.length > 0}
            overLimit={lookup.overLimit}
            ids={ids}
            text={lookup.text}
            setText={lookup.setText}
            onClear={lookup.clearInput}
            onSubmit={lookup.submit}
          />
          <LookupStatus loading={loading} idCount={ids.length} />
          <ResultsPanel
            results={results}
            error={error}
            onClear={lookup.clearResults}
          />
        </div>
      </div>
    </>
  );
}
