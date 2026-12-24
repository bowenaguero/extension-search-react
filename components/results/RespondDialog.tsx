import IconButton from '@/components/common/IconButton';
import { copyToClipboard } from '@/lib/clipboard';
import { resultName } from '@/lib/extensions/format';
import { isFirefoxId } from '@/lib/extensions/ids';
import { type ResponseFormat, writeResponse } from '@/lib/extensions/response';
import { cn } from '@/lib/utils';
import type { ReportEntry } from '@/types/extension';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

const FORMATS: {
  format: ResponseFormat;
  label: string;
  /** What to know before using it. */
  note: string;
  accepts: (id: string) => boolean;
}[] = [
  {
    format: 'chromium',
    label: 'Chrome and Edge policy',
    note: 'Merge this into your current blocklist. On its own, it replaces it.',
    accepts: (id) => !isFirefoxId(id),
  },
  {
    format: 'firefox',
    label: 'Firefox policy',
    note: 'Merge this into your current policies.json. On its own, it replaces it.',
    accepts: isFirefoxId,
  },
  {
    format: 'splunk',
    label: 'Splunk',
    note: 'Searches every index for 30 days. Name your endpoint index to make it faster.',
    accepts: () => true,
  },
  {
    format: 'defender',
    label: 'Defender',
    note: 'Finds machines where a file of the extension was written in the last 30 days.',
    accepts: () => true,
  },
];

interface RespondDialogProps {
  results: ReportEntry[];
  onClose: () => void;
}

/** Turns chosen results into a blocklist policy or a hunting query. */
export default function RespondDialog({
  results,
  onClose,
}: RespondDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [chosen, setChosen] = useState(
    () =>
      new Set(results.filter((entry) => entry.flags).map((entry) => entry.id)),
  );
  const formats = FORMATS.filter(({ accepts }) =>
    results.some((entry) => accepts(entry.id)),
  );
  const [format, setFormat] = useState(formats[0].format);
  const current = formats.find((option) => option.format === format)!;

  useEffect(() => dialogRef.current?.showModal(), []);
  // Closing it this way gives the focus back to the button that opened it.
  const close = () => dialogRef.current?.close();

  const ids = results
    .map((entry) => entry.id)
    .filter((id) => chosen.has(id) && current.accepts(id));
  const output = ids.length > 0 ? writeResponse(format, ids) : '';

  const toggle = (id: string) => {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    setChosen(next);
  };

  const allChosen = results.every((entry) => chosen.has(entry.id));

  const copy = async () => {
    if (await copyToClipboard(output)) {
      toast.success(`${current.label} copied`);
      close();
    } else {
      // A toast would be behind the dialog.
      setCopyFailed(true);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="respond-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-4xl flex-col overflow-hidden rounded-md border bg-background text-foreground shadow-lg dark:scheme-dark backdrop:bg-black/50 open:flex"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="flex shrink-0 items-center justify-between py-2 pr-2 pl-5">
        <h2 id="respond-title" className="font-medium">
          Block or hunt
        </h2>
        <IconButton label="Close" onClick={close}>
          <X size={18} />
        </IconButton>
      </div>

      <div className="grid min-h-0 flex-1 overflow-y-auto border-t md:grid-cols-[2fr_3fr] md:overflow-hidden">
        <fieldset className="flex min-h-0 min-w-0 flex-col border-b md:h-112 md:border-r md:border-b-0">
          <legend className="sr-only">Extensions to include</legend>
          <label className="flex shrink-0 cursor-pointer items-center gap-3 border-b px-5 py-3 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={allChosen}
              ref={(input) => {
                if (input) input.indeterminate = chosen.size > 0 && !allChosen;
              }}
              onChange={() =>
                setChosen(
                  new Set(allChosen ? [] : results.map((entry) => entry.id)),
                )
              }
            />
            {chosen.size} of {results.length} chosen
          </label>
          <div className="max-h-48 min-h-0 flex-1 overflow-y-auto py-2 md:max-h-none">
            {results.map((entry) => (
              <label
                key={entry.id}
                className="flex cursor-pointer items-start gap-3 px-5 py-1.5 text-sm hover:bg-muted/50"
              >
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                  checked={chosen.has(entry.id)}
                  onChange={() => toggle(entry.id)}
                />
                <span className="min-w-0">
                  <span className="block truncate">{resultName(entry)}</span>
                  <span className="block truncate font-mono text-xs text-muted-foreground">
                    {entry.id}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex min-h-0 min-w-0 flex-col gap-3 p-5 md:h-112">
          <div
            role="group"
            aria-label="Format"
            className="flex shrink-0 flex-wrap gap-1"
          >
            {formats.map((option) => (
              <button
                key={option.format}
                type="button"
                aria-pressed={option.format === format}
                className={cn(
                  'cursor-pointer rounded-md px-3 py-1.5 text-sm transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                  option.format === format
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
                onClick={() => setFormat(option.format)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <pre
            tabIndex={0}
            aria-label={current.label}
            className="min-h-48 flex-1 overflow-auto rounded-md border bg-transparent p-3 font-mono text-[13px] leading-5 break-all whitespace-pre-wrap dark:bg-input/30"
          >
            {output || (
              <span className="text-muted-foreground">
                {chosen.size === 0
                  ? 'Choose the extensions to include.'
                  : `None of the chosen extensions fit a ${current.label}.`}
              </span>
            )}
          </pre>
          <p className="shrink-0 text-sm text-muted-foreground">
            {copyFailed
              ? 'Could not copy it. Select the text above instead.'
              : current.note}
          </p>
          <button
            type="button"
            className="min-h-10 shrink-0 cursor-pointer rounded-md bg-primary p-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!output}
            onClick={copy}
          >
            Copy
          </button>
        </div>
      </div>
    </dialog>
  );
}
