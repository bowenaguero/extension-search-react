import IconButton from '@/components/common/IconButton';
import { Input } from '@/components/ui/input';
import { copyToClipboard } from '@/lib/clipboard';
import { Upload, Copy, Trash2 } from 'lucide-react';
import { type ChangeEvent, useRef } from 'react';
import { toast } from 'sonner';

interface SearchToolbarProps {
  ids: string[];
  setText: (text: string) => void;
  onClear: () => void;
}

export default function SearchToolbar({
  ids,
  setText,
  onClear,
}: SearchToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    if (inputRef.current) {
      inputRef.current.click();
    }
  };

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
    <div className="flex flex-row h-[6%] items-center justify-center gap-2 py-6 font-light">
      <IconButton onClick={() => handleCopyExtensionIds()}>
        <Copy size="1em" />
      </IconButton>
      <label htmlFor="file-upload">
        <IconButton onClick={handleUploadClick}>
          <Upload size="1em" />
        </IconButton>
        <Input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
        />
      </label>
      <IconButton onClick={() => handleClearExtensionIds()}>
        <Trash2 size="1em" />
      </IconButton>
    </div>
  );
}
