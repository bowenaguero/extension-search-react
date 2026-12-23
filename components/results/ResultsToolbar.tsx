'use client';

import { resultCounts } from './result-text';
import { Button } from '@/components/ui/button';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadJsonFile } from '@/lib/download';
import type { ExtensionResult } from '@/types/extension';
import { Copy, Download, Pencil } from 'lucide-react';
import { toast } from 'sonner';

interface ResultsToolbarProps {
  results: ExtensionResult[];
  onEditIds: () => void;
}

const ACTION = 'h-11 px-2.5 font-normal text-gray-200 md:h-9';

export default function ResultsToolbar({
  results,
  onEditIds,
}: ResultsToolbarProps) {
  const copyJson = async () => {
    if (await copyToClipboard(JSON.stringify(results, null, 2)))
      toast.success('Results copied');
    else toast.error('The browser blocked copying');
  };

  return (
    <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
      <div role="status" className="flex items-baseline gap-2">
        <p className="text-base font-medium whitespace-nowrap text-gray-50 tabular-nums">
          {`${results.length} ${results.length === 1 ? 'result' : 'results'}`}
        </p>
        <p className="font-mono text-[11px] text-gray-400 tabular-nums">
          {resultCounts(results)}
        </p>
      </div>
      <div className="-ml-2.5 flex flex-wrap items-center gap-x-1 md:ml-0">
        <Button variant="ghost" className={ACTION} onClick={onEditIds}>
          <Pencil aria-hidden="true" />
          Edit IDs
        </Button>
        <Button variant="ghost" className={ACTION} onClick={copyJson}>
          <Copy aria-hidden="true" />
          Copy JSON
        </Button>
        <Button
          variant="ghost"
          className={ACTION}
          onClick={() => downloadJsonFile(results, 'extensions.json')}
        >
          <Download aria-hidden="true" />
          Download
        </Button>
      </div>
    </div>
  );
}
