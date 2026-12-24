import IconButton from '@/components/common/IconButton';
import { Input } from '@/components/ui/input';
import { copyToClipboard } from '@/lib/clipboard';
import { MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import { cn } from '@/lib/utils';
import { Upload, Copy, Trash2 } from 'lucide-react';
import { type ChangeEvent, useRef } from 'react';
import { toast } from 'sonner';

interface SearchToolbarProps {
  ids: string[];
  machineCount: number;
  overLimit: boolean;
  isEmpty: boolean;
  onImport: (files: File[]) => void;
  onClear: () => void;
}

export default function SearchToolbar({
  ids,
  machineCount,
  overLimit,
  isEmpty,
  onImport,
  onClear,
}: SearchToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    // Let the same file be chosen again.
    event.target.value = '';
    if (files.length > 0) onImport(files);
  };

  const handleCopyExtensionIds = async () => {
    if (await copyToClipboard(ids.join('\n'))) {
      toast.success('Extension IDs copied to clipboard');
    } else {
      toast.error('Could not copy the extension IDs');
    }
  };

  return (
    <div className="shrink-0 py-2">
      <div className="flex items-center justify-center gap-2">
        <IconButton
          label="Copy extension IDs"
          onClick={handleCopyExtensionIds}
          disabled={ids.length === 0}
        >
          <Copy size={18} />
        </IconButton>

        <IconButton
          label="Upload text files"
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={18} />
        </IconButton>
        <Input
          ref={inputRef}
          type="file"
          multiple
          aria-label="Text files with extension IDs"
          className="hidden"
          onChange={handleFileChange}
        />

        <IconButton
          label="Clear extension IDs"
          onClick={onClear}
          disabled={isEmpty}
        >
          <Trash2 size={18} />
        </IconButton>
      </div>
      <p
        className={cn(
          'pb-1 text-center text-sm text-muted-foreground tabular-nums',
          overLimit && 'text-destructive',
        )}
      >
        {ids.length} / {MAX_EXTENSION_IDS} IDs
        {machineCount > 0 &&
          ` · ${machineCount.toLocaleString('en-US')} ${machineCount === 1 ? 'machine' : 'machines'}`}
      </p>
    </div>
  );
}
