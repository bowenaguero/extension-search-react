import RespondDialog from './RespondDialog';
import IconButton from '@/components/common/IconButton';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadJsonFile } from '@/lib/download';
import { formatAsTable, summarizeResults } from '@/lib/extensions/format';
import type { ReportEntry } from '@/types/extension';
import { Copy, Download, ShieldBan, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface ResultsToolbarProps {
  results: ReportEntry[];
  uncheckedLists: string[];
  onClear: () => void;
}

export default function ResultsToolbar({
  results,
  uncheckedLists,
  onClear,
}: ResultsToolbarProps) {
  const [responding, setResponding] = useState(false);

  const copyData = async () => {
    if (await copyToClipboard(formatAsTable(results))) {
      toast.success('Results copied as a table');
    } else {
      toast.error('Could not copy the results');
    }
  };

  const downloadData = () => {
    downloadJsonFile(results, 'Extensions.json');
  };

  return (
    <div className="shrink-0 border-b py-2">
      <div className="flex items-center justify-center gap-2">
        <IconButton label="Copy results as a table" onClick={copyData}>
          <Copy size={18} />
        </IconButton>
        <IconButton label="Download results as JSON" onClick={downloadData}>
          <Download size={18} />
        </IconButton>
        <IconButton label="Block or hunt" onClick={() => setResponding(true)}>
          <ShieldBan size={18} />
        </IconButton>
        <IconButton label="Clear results" onClick={onClear}>
          <Trash2 size={18} />
        </IconButton>
      </div>
      <p
        role="status"
        className="px-4 pb-1 text-center text-sm text-muted-foreground tabular-nums"
      >
        {summarizeResults(results)}
      </p>
      {uncheckedLists.length > 0 && (
        <p className="px-4 pb-1 text-center text-sm text-amber-700 dark:text-amber-400">
          Could not load {uncheckedLists.join(' and ')}, so a harmful extension
          may not be flagged.
        </p>
      )}
      {responding && (
        <RespondDialog results={results} onClose={() => setResponding(false)} />
      )}
    </div>
  );
}
