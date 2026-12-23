'use client';

import ResultsPanel from '@/components/results/ResultsPanel';
import SearchPanel from '@/components/search/SearchPanel';
import { useExtensionLookup } from '@/hooks/useExtensionLookup';

export default function Home() {
  const lookup = useExtensionLookup();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[26rem_minmax(0,1fr)]">
      <SearchPanel lookup={lookup} />
      <ResultsPanel
        ids={lookup.ids}
        results={lookup.results}
        loading={lookup.loading}
        onLoadExample={lookup.setText}
      />
    </div>
  );
}
