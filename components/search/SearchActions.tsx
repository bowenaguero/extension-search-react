'use client';

import { Button } from '@/components/ui/button';
import { copyToClipboard } from '@/lib/clipboard';
import { Copy, FolderOpen, Trash2 } from 'lucide-react';
import { type ChangeEvent, type ComponentProps, useRef } from 'react';
import { toast } from 'sonner';

const MAX_FILE_BYTES = 10_000;

interface SearchActionsProps {
  ids: string[];
  hasText: boolean;
  disabled: boolean;
  onLoadText: (text: string) => void;
  onClear: () => void;
}

function ActionButton(props: ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      className="h-11 px-2.5 font-normal text-muted-foreground lg:h-9"
      {...props}
    />
  );
}

export default function SearchActions({
  ids,
  hasText,
  disabled,
  onLoadText,
  onClear,
}: SearchActionsProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      toast.error('That file is over 10 KB. Choose a smaller list.');
      return;
    }
    onLoadText(await file.text());
  };

  const copyIds = async () => {
    if (await copyToClipboard(ids.join('\n'))) toast.success('IDs copied');
    else toast.error('The browser blocked copying');
  };

  return (
    <div className="-mx-2.5 flex flex-wrap items-center gap-x-1">
      <ActionButton
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        <FolderOpen aria-hidden="true" />
        Choose a file
      </ActionButton>
      <input
        ref={inputRef}
        type="file"
        hidden
        aria-label="Choose a file of extension IDs"
        onChange={readFile}
      />
      {ids.length > 0 && (
        <ActionButton disabled={disabled} onClick={copyIds}>
          <Copy aria-hidden="true" />
          Copy IDs
        </ActionButton>
      )}
      {hasText && (
        <ActionButton disabled={disabled} onClick={onClear}>
          <Trash2 aria-hidden="true" />
          Clear
        </ActionButton>
      )}
    </div>
  );
}
