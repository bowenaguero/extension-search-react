'use client';

import ResultsPanel from '@/components/results/ResultsPanel';
import SearchPanel from '@/components/search/SearchPanel';
import Topbar from '@/components/topbar/Topbar';
import { useExtensionLookup } from '@/hooks/useExtensionLookup';

export default function Home() {
  const lookup = useExtensionLookup();

  if (lookup.results.length === 0) {
    return <SearchPanel lookup={lookup} />;
  }

  const startOver = () => {
    lookup.clearInput();
    lookup.clearResults();
  };

  return (
    <>
      <Topbar onStartOver={startOver} />
      <ResultsPanel results={lookup.results} onEditIds={lookup.clearResults} />
    </>
  );
}
