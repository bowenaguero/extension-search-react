import ResultsTable from '@/components/results/ResultsTable';
import ResultsToolbar from '@/components/results/ResultsToolbar';
import type { ExtensionResult } from '@/types/extension';
import { CircleAlert } from 'lucide-react';

interface ResultsPanelProps {
  results: ExtensionResult[];
  error: string | null;
  onClear: () => void;
}

export default function ResultsPanel({
  results,
  error,
  onClear,
}: ResultsPanelProps) {
  return (
    <div
      className={`${results.length > 0 ? '' : 'hidden md:block'} flex h-full w-[80%] md:w-[35%] flex-col rounded-md border shadow-lg`}
    >
      {results.length > 0 ? (
        <div className="scrollbar-hide h-full w-full overflow-y-scroll">
          <ResultsToolbar results={results} onClear={onClear} />
          <ResultsTable results={results} />
        </div>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-8">
          <p className="text-md flex items-center gap-1">
            <CircleAlert size="1em" />
            {error ?? 'Submit extension IDs to view results.'}
          </p>
        </div>
      )}
    </div>
  );
}
