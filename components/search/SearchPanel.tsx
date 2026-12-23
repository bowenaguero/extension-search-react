import { ExtensionIdEditor } from '@/components/search/ExtensionIdEditor';
import SearchToolbar from '@/components/search/SearchToolbar';
import { Lock } from 'lucide-react';

interface SearchPanelProps {
  loading: boolean;
  overLimit: boolean;
  ids: string[];
  text: string;
  setText: (text: string) => void;
  onClear: () => void;
  onSubmit: () => void;
}

export default function SearchPanel({
  loading,
  overLimit,
  ids,
  text,
  setText,
  onClear,
  onSubmit,
}: SearchPanelProps) {
  return (
    <div className="flex h-[60dvh] min-h-80 min-w-0 flex-col rounded-md border px-4 pb-4 shadow-lg md:h-auto md:min-h-0 lg:px-6 lg:pb-6">
      <SearchToolbar
        ids={ids}
        isEmpty={text === ''}
        setText={setText}
        onClear={onClear}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-4 lg:gap-6">
        <ExtensionIdEditor
          className="min-h-0 flex-1 text-sm"
          value={text}
          placeholder="Paste your extension IDs here"
          onChange={setText}
        />
        <div className="flex flex-row gap-4">
          {overLimit ? (
            <button
              className="flex-grow cursor-not-allowed rounded-md bg-destructive/80 p-2 opacity-50 dark:bg-destructive/60"
              disabled
            >
              <div className="flex items-center justify-center gap-2">
                <Lock className="text-destructive-foreground" size="1em" />
                <p className="font-medium text-destructive-foreground">
                  Limit Reached
                </p>
              </div>
            </button>
          ) : (
            <button
              className="flex-grow rounded-md bg-primary p-2 font-medium text-primary-foreground cursor-pointer transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-primary/80"
              onClick={onSubmit}
              disabled={loading || ids.length === 0}
            >
              Submit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
