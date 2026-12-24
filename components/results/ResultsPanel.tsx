import ResultsTable from './ResultsTable';
import ResultsToolbar from './ResultsToolbar';
import { THREAT_SOURCES } from '@/lib/threats/sources';
import type { ReportEntry } from '@/types/extension';
import { CircleAlert } from 'lucide-react';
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
  loading: boolean;
  error: string | null;
  onClear: () => void;
}

export default function ResultsPanel({
  results,
  uncheckedLists,
  loading,
  error,
  onClear,
}: ResultsPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const answered = results.length > 0 || error !== null;

  // On phones the results sit below the editor, so bring them into view.
  useEffect(() => {
    if (answered) panelRef.current?.scrollIntoView();
  }, [answered]);

  return (
    <div
      ref={panelRef}
      className="flex min-h-48 min-w-0 scroll-mt-4 flex-col overflow-hidden rounded-md border shadow-lg"
    >
      {results.length > 0 ? (
        <>
          <ResultsToolbar
            results={results}
            uncheckedLists={uncheckedLists}
            onClear={onClear}
          />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ResultsTable results={results} />
            <Credits />
          </div>
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center p-8 text-center">
          {error ? (
            <p role="alert" className="text-destructive">
              <CircleAlert className="mr-1.5 inline size-4 align-[-0.15em]" />
              {error}
            </p>
          ) : (
            <p role="status" className="text-muted-foreground">
              {loading
                ? 'Checking the stores and threat lists…'
                : 'Submit extension IDs to view results.'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
