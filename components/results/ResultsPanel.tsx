import EmptyResults from './EmptyResults';
import ResultItem from './ResultItem';
import ResultsHeader from './ResultsHeader';
import { rowsFor } from './result-rows';
import { MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import type { ExtensionResult } from '@/types/extension';

interface ResultsPanelProps {
  ids: string[];
  results: ExtensionResult[];
  loading: boolean;
  onLoadExample: (text: string) => void;
}

export default function ResultsPanel({
  ids,
  results,
  loading,
  onLoadExample,
}: ResultsPanelProps) {
  const rows = rowsFor(ids, results, loading);

  return (
    <main className="flex min-w-0 flex-col px-1 py-5 lg:px-8 lg:py-6">
      {rows.length === 0 ? (
        <EmptyResults onLoadExample={onLoadExample} />
      ) : (
        <>
          <ResultsHeader rows={rows} />
          <ul
            aria-label="Extensions"
            aria-busy={loading}
            className="mt-4 w-full max-w-4xl"
          >
            {rows.slice(0, MAX_EXTENSION_IDS).map((row, index) => (
              <ResultItem key={row.id} row={row} index={index} />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
