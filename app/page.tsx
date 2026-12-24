'use client';

import Logo from '@/components/common/Logo';
import SplitView from '@/components/common/SplitView';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import ResultsPanel from '@/components/results/ResultsPanel';
import SearchPanel from '@/components/search/SearchPanel';
import { siteConfig } from '@/config/site';
import { useExtensionLookup } from '@/hooks/useExtensionLookup';
import { useFileImport } from '@/hooks/useFileImport';

export default function Home() {
  const lookup = useExtensionLookup();
  const { ids, results, loading, error, overLimit } = lookup;
  const { dragging, importFiles, dropProps } = useFileImport(lookup.addText);

  return (
    <>
      <ThemeToggle />
      <main
        {...dropProps}
        className="mx-auto flex min-h-dvh max-w-[1600px] flex-col px-4 pb-8 md:h-dvh md:px-10 md:pb-12"
      >
        <h1 className="flex items-center justify-center gap-3 pt-16 pb-8 font-mono text-2xl font-bold tracking-tight md:gap-5 md:py-11 md:text-5xl">
          <Logo className="size-[1.25em] shrink-0" />
          {siteConfig.name}
        </h1>
        <SplitView
          primary={
            <SearchPanel
              loading={loading}
              error={error}
              overLimit={overLimit}
              ids={ids}
              machineCount={lookup.machineCount}
              text={lookup.text}
              setText={lookup.setText}
              dragging={dragging}
              onImport={importFiles}
              onSubmit={lookup.submit}
            />
          }
          secondary={
            results.length > 0 && (
              <ResultsPanel
                results={results}
                uncheckedLists={lookup.uncheckedLists}
                loading={loading}
                onClear={lookup.clearResults}
              />
            )
          }
        />
      </main>
    </>
  );
}
