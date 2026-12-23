import { ExtensionIdEditor } from '@/components/search/ExtensionIdEditor';
import SearchToolbar from '@/components/search/SearchToolbar';
import { Lock } from 'lucide-react';

interface SearchPanelProps {
  hiddenOnMobile: boolean;
  overLimit: boolean;
  ids: string[];
  text: string;
  setText: (text: string) => void;
  onClear: () => void;
  onSubmit: () => void;
}

export default function SearchPanel({
  hiddenOnMobile,
  overLimit,
  ids,
  text,
  setText,
  onClear,
  onSubmit,
}: SearchPanelProps) {
  return (
    <div
      className={`${
        hiddenOnMobile ? 'hidden' : 'flex'
      } md:flex h-full w-[80%] flex-col rounded-md border px-8 pb-8 shadow-lg md:w-[35%]`}
    >
      <SearchToolbar ids={ids} setText={setText} onClear={onClear} />
      <div className="flex h-full flex-col gap-6">
        <ExtensionIdEditor
          className="h-full rounded-md border text-sm md:text-md"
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
              className="flex-grow rounded-md bg-primary p-2 font-medium text-primary-foreground hover:cursor-pointer hover:bg-primary/90 dark:hover:bg-primary/80"
              onClick={onSubmit}
            >
              Submit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
