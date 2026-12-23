import IconButton from '@/components/common/IconButton';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadJsonFile } from '@/lib/download';
import type { ExtensionResult } from '@/types/extension';
import { Download, Copy, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface ResultsToolbarProps {
  results: ExtensionResult[];
  onClear: () => void;
}

export default function ResultsToolbar({
  results,
  onClear,
}: ResultsToolbarProps) {
  const copyData = async () => {
    if (await copyToClipboard(JSON.stringify(results, null, 2))) {
      toast.success('Extension data copied to clipboard');
    } else {
      toast.error('Could not copy the extension data');
    }
  };

  const clearData = () => {
    onClear();
    toast.success('Extension data cleared');
  };

  const downloadData = () => {
    downloadJsonFile(results, 'Extensions.json');
  };

  return (
    <div className="flex shrink-0 items-center justify-center gap-2 border-b py-2">
      <IconButton label="Copy results as JSON" onClick={copyData}>
        <Copy size={18} />
      </IconButton>
      <IconButton label="Download results as JSON" onClick={downloadData}>
        <Download size={18} />
      </IconButton>
      <IconButton label="Clear results" onClick={clearData}>
        <Trash2 size={18} />
      </IconButton>
    </div>
  );
}
