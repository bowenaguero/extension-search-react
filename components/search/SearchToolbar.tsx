import IconButton from '@/components/common/IconButton';
import { Input } from '@/components/ui/input';
import { copyToClipboard } from '@/lib/clipboard';
import { Upload, Copy, Trash2 } from 'lucide-react';
import { type ChangeEvent, useRef } from 'react';
import { toast } from 'sonner';

interface SearchToolbarProps {
  ids: string[];
  isEmpty: boolean;
  onImport: (files: File[]) => void;
  onClear: () => void;
}

export default function SearchToolbar({
  ids,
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
    <div className="flex shrink-0 items-center justify-center gap-2 py-2">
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
  );
}
