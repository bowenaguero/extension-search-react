'use client';

import { type ResultRow, isAnswered, summaryOf } from './result-rows';
import { Button } from '@/components/ui/button';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadJsonFile } from '@/lib/download';
import { Copy, Download } from 'lucide-react';
import { toast } from 'sonner';

const ACTION = 'h-11 px-3 font-normal lg:h-9';

export default function ResultsHeader({ rows }: { rows: ResultRow[] }) {
  const results = rows.filter(isAnswered);

  const copyJson = async () => {
    if (await copyToClipboard(JSON.stringify(results, null, 2))) {
      toast.success('Results copied');
    } else {
      toast.error('The browser blocked copying');
    }
  };

  return (
    <div className="flex max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-3 lg:px-4">
      <div role="status">
        <h2 className="text-xl font-semibold tracking-tight tabular-nums">
          {`${rows.length} ${rows.length === 1 ? 'extension' : 'extensions'}`}
        </h2>
        <p className="text-sm text-muted-foreground">{summaryOf(rows)}</p>
      </div>
      {results.length > 0 && (
        <div className="flex gap-2">
          <Button variant="outline" className={ACTION} onClick={copyJson}>
            <Copy aria-hidden="true" />
            Copy JSON
          </Button>
          <Button
            variant="outline"
            className={ACTION}
            onClick={() => downloadJsonFile(results, 'extensions.json')}
          >
            <Download aria-hidden="true" />
            Download JSON
          </Button>
        </div>
      )}
    </div>
  );
}
