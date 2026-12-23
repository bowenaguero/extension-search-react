import IconButton from '@/components/common/IconButton';
import { Input } from '@/components/ui/input';
import { copyToClipboard } from '@/lib/clipboard';
import { Upload, Copy, Trash2 } from 'lucide-react';
import { type ChangeEvent, useRef } from 'react';
import { toast } from 'sonner';

interface SearchToolbarProps {
  ids: string[];
  isEmpty: boolean;
  setText: (text: string) => void;
  onClear: () => void;
}

export default function SearchToolbar({
  ids,
  isEmpty,
  setText,
  onClear,
}: SearchToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClearExtensionIds = () => {
    onClear();
    toast.success('Extension IDs cleared');
  };

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Let the same file be chosen again.
    event.target.value = '';
    if (file) {
      if (file.size > 10000) {
        toast.error('File too large');
        return;
      }
      setText(await file.text());
    }
  }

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
        label="Upload a text file"
        onClick={() => inputRef.current?.click()}
      >
        <Upload size={18} />
      </IconButton>
      <Input
        ref={inputRef}
        type="file"
        aria-label="Text file with extension IDs"
        className="hidden"
        onChange={handleFileChange}
      />

      <IconButton
        label="Clear extension IDs"
        onClick={handleClearExtensionIds}
        disabled={isEmpty}
      >
        <Trash2 size={18} />
      </IconButton>
    </div>
  );
}
