import ResultsTable from './ResultsTable';
import ResultsToolbar from './ResultsToolbar';
import { THREAT_SOURCES } from '@/lib/threats/sources';
import { cn } from '@/lib/utils';
import type { ReportEntry } from '@/types/extension';
import { ChevronsRight } from 'lucide-react';
import { Fragment, useEffect, useRef } from 'react';

/** The lists' license asks for this. */
function Credits() {
  return (
    <p className="border-t px-5 py-4 text-center text-xs text-muted-foreground">
      Flags come from{' '}
      {THREAT_SOURCES.map(({ name, homepage }, index) => (
        <Fragment key={name}>
          {index > 0 && ' and '}
          <a
            href={homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            {name}
          </a>
        </Fragment>
      ))}{' '}
      (CC BY 4.0). No flag does not mean safe.
    </p>
  );
}

interface ResultsPanelProps {
  results: ReportEntry[];
  uncheckedLists: string[];
  /** A new lookup is about to replace these results. */
  loading: boolean;
  onClear: () => void;
}

export default function ResultsPanel({
  results,
  uncheckedLists,
  loading,
  onClear,
}: ResultsPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // On phones the results sit below the editor, so bring them into view.
  useEffect(() => {
    panelRef.current?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  }, [results]);

  return (
    <>
      <div className="flex shrink-0 items-center justify-center md:w-20">
        {/* The panels are stacked on phones, so the arrow points down. */}
        <ChevronsRight className="size-10 rotate-90 md:rotate-0" aria-hidden />
      </div>
      <div
        ref={panelRef}
        inert={loading}
        className={cn(
          'flex min-h-48 min-w-0 scroll-mt-4 flex-col overflow-hidden rounded-md border shadow-lg transition-opacity md:flex-1',
          loading && 'opacity-50',
        )}
      >
        <ResultsToolbar
          results={results}
          uncheckedLists={uncheckedLists}
          onClear={onClear}
        />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ResultsTable results={results} />
          <Credits />
        </div>
      </div>
    </>
  );
}
