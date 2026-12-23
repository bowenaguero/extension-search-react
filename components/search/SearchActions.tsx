'use client';

import { copyToClipboard } from '@/lib/clipboard';
import { Copy, FolderOpen, Trash2 } from 'lucide-react';
import { type ChangeEvent, type ComponentProps, useRef } from 'react';
import { toast } from 'sonner';

const MAX_FILE_BYTES = 10_000;

interface SearchActionsProps {
  ids: string[];
  hasText: boolean;
  onLoadText: (text: string) => void;
  onClear: () => void;
}

function PillButton(props: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-gray-400 hover:bg-white/[0.06] hover:text-gray-200 focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:outline-none motion-safe:transition-colors [&_svg]:size-4"
      {...props}
    />
  );
}

export default function SearchActions({
  ids,
  hasText,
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
    <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2">
      <PillButton onClick={() => inputRef.current?.click()}>
        <FolderOpen aria-hidden="true" />
        Choose a file
      </PillButton>
      <input
        ref={inputRef}
        type="file"
        hidden
        aria-label="Choose a file of extension IDs"
        onChange={readFile}
      />
      {ids.length > 0 && (
        <PillButton onClick={copyIds}>
          <Copy aria-hidden="true" />
          Copy IDs
        </PillButton>
      )}
      {hasText && (
        <PillButton onClick={onClear}>
          <Trash2 aria-hidden="true" />
          Clear
        </PillButton>
      )}
    </div>
  );
}
