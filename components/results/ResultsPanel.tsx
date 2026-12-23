import ResultsTable from './ResultsTable';
import ResultsToolbar from './ResultsToolbar';
import type { ExtensionResult } from '@/types/extension';
import { CircleAlert } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface ResultsPanelProps {
  results: ExtensionResult[];
  loading: boolean;
  error: string | null;
  onClear: () => void;
}

export default function ResultsPanel({
  results,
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
          <ResultsToolbar results={results} onClear={onClear} />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ResultsTable results={results} />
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
                ? 'Checking the Chrome and Edge stores…'
                : 'Submit extension IDs to view results.'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
