import { ExtensionIdEditor } from '@/components/search/ExtensionIdEditor';
import SearchToolbar from '@/components/search/SearchToolbar';
import SubmitButton from '@/components/search/SubmitButton';
import { cn } from '@/lib/utils';
import type { ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { CircleAlert } from 'lucide-react';
import { type KeyboardEvent, useRef } from 'react';
import { toast } from 'sonner';

interface SearchPanelProps {
  loading: boolean;
  error: string | null;
  overLimit: boolean;
  dragging: boolean;
  ids: string[];
  /** Named in a pasted export. */
  machineCount: number;
  text: string;
  setText: (text: string) => void;
  onImport: (files: File[]) => void;
  onSubmit: () => void;
}

export default function SearchPanel({
  loading,
  error,
  overLimit,
  dragging,
  ids,
  machineCount,
  text,
  setText,
  onImport,
  onSubmit,
}: SearchPanelProps) {
  const editorRef = useRef<ReactCodeMirrorRef>(null);

  const clear = () => {
    setText('');
    editorRef.current?.view?.focus();
    toast.success('Extension IDs cleared', {
      action: { label: 'Undo', onClick: () => setText(text) },
    });
  };

  // Capturing keeps the editor from adding a line for the same keys.
  const submitWithKeyboard = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!loading) onSubmit();
  };

  return (
    <div
      className={cn(
        'flex h-[60dvh] min-h-80 flex-col rounded-md border px-4 pb-4 shadow-lg transition-colors md:h-full md:min-h-0 lg:px-6 lg:pb-6',
        dragging && 'border-extension-id bg-extension-id/5',
      )}
    >
      <SearchToolbar
        ids={ids}
        machineCount={machineCount}
        overLimit={overLimit}
        isEmpty={text === ''}
        onImport={onImport}
        onClear={clear}
      />
      <div
        className="flex min-h-0 flex-1 flex-col gap-4 lg:gap-6"
        onKeyDownCapture={submitWithKeyboard}
      >
        <ExtensionIdEditor
          ref={editorRef}
          className="min-h-0 flex-1 text-sm"
          value={text}
          placeholder="Paste extension IDs, a log, or an export with hostnames"
          onChange={setText}
        />
        <SubmitButton
          loading={loading}
          overLimit={overLimit}
          noIds={ids.length === 0 && text.trim() !== ''}
          disabled={ids.length === 0}
          onSubmit={onSubmit}
        />
        <p role="status" className="sr-only">
          {loading && 'Checking the stores and threat lists…'}
        </p>
        {error && (
          <p role="alert" className="text-center text-sm text-destructive">
            <CircleAlert className="mr-1.5 inline size-4 align-[-0.2em]" />
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
