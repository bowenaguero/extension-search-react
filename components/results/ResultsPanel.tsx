import ResultCards from './ResultCards';
import ResultsTable from './ResultsTable';
import ResultsToolbar from './ResultsToolbar';
import type { ExtensionResult } from '@/types/extension';

interface ResultsPanelProps {
  results: ExtensionResult[];
  onEditIds: () => void;
}

export default function ResultsPanel({
  results,
  onEditIds,
}: ResultsPanelProps) {
  return (
    <main className="rise-in mx-auto w-full px-3 pt-3 pb-8 md:w-[90%] md:px-0 md:pt-6">
      <h1 className="sr-only">Extension lookup results</h1>
      <ResultsToolbar results={results} onEditIds={onEditIds} />
      <div className="mt-4 hidden md:block">
        <ResultsTable results={results} />
      </div>
      <div className="mt-3 md:hidden">
        <ResultCards results={results} />
      </div>
    </main>
  );
}
