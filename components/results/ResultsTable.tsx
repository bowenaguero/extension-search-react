import ExtensionDetails, { hasDetails } from './ExtensionDetails';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { resultName } from '@/lib/extensions/format';
import { cn } from '@/lib/utils';
import type { ReportEntry, StoreName } from '@/types/extension';
import { ChevronDown, CircleAlert, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { type MouseEvent, useId, useState } from 'react';

const STORE_LOGOS: Record<StoreName, string> = {
  Chrome: '/images/Chrome_Logo.svg',
  Edge: '/images/Edge_Logo.svg',
  Firefox: '/images/Firefox_Logo.svg',
};

const CAUTION = 'text-amber-700 dark:text-amber-400';

function StatusIcon({ entry }: { entry: ReportEntry }) {
  switch (entry.status) {
    case 'found':
      return (
        <Image
          src={STORE_LOGOS[entry.store]}
          alt={entry.store}
          height={20}
          width={20}
        />
      );
    case 'not_found':
      return (
        <X
          className="size-5 text-muted-foreground"
          role="img"
          aria-label="Not Found"
        />
      );
    case 'error':
      return (
        <CircleAlert
          className={cn('size-5', CAUTION)}
          role="img"
          aria-label="Could not check"
        />
      );
  }
}

function Name({ entry }: { entry: ReportEntry }) {
  if (entry.status === 'found') {
    return (
      <Link
        href={entry.url}
        target="_blank"
        rel="noopener noreferrer"
        className="break-words text-primary underline decoration-muted-foreground/50 underline-offset-4 hover:decoration-current"
      >
        {entry.title}
      </Link>
    );
  }
  return (
    <span
      className={cn(
        'break-words',
        entry.status === 'error'
          ? CAUTION
          : !entry.knownAs && 'text-muted-foreground',
      )}
    >
      {resultName(entry)}
    </span>
  );
}

/** What to know before opening the row. */
function Summary({ entry }: { entry: ReportEntry }) {
  // The worst report, which is all a row has room for.
  const flag = entry.flags?.[0];
  const machines = entry.machines?.length ?? 0;
  if (!flag && machines === 0) return null;

  return (
    <p className="flex flex-wrap gap-x-2 text-[13px] text-muted-foreground tabular-nums">
      {flag && (
        <span
          className={cn(
            'font-medium',
            flag.level === 'malicious' ? 'text-destructive' : CAUTION,
          )}
        >
          {flag.reason}
        </span>
      )}
      {machines > 0 && (
        <span>
          {machines} {machines === 1 ? 'machine' : 'machines'}
        </span>
      )}
    </p>
  );
}

function ResultRow({ entry }: { entry: ReportEntry }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const canOpen = hasDetails(entry);

  // The whole row is a target, except what has a use of its own.
  const toggleFromRow = (event: MouseEvent) => {
    if ((event.target as Element).closest('a, button, [data-id]')) return;
    setOpen(!open);
  };

  return (
    <>
      <TableRow
        className={cn(canOpen && 'cursor-pointer', open && 'border-b-0')}
        onClick={canOpen ? toggleFromRow : undefined}
      >
        <TableCell className="w-13 py-3 pl-4 @lg:w-16 @lg:pl-6">
          <StatusIcon entry={entry} />
        </TableCell>
        <TableCell className="py-3 pr-0 @lg:pr-2">
          <div className="flex flex-col-reverse items-start gap-x-5 gap-y-0.5 @xl:flex-row @xl:items-center">
            <span
              data-id
              className="cursor-text font-mono text-xs break-all text-muted-foreground select-all @xl:w-64 @xl:text-[13px] @xl:shrink-0"
            >
              {entry.id}
            </span>
            <div className="min-w-0">
              <Name entry={entry} />
              <Summary entry={entry} />
            </div>
          </div>
        </TableCell>
        <TableCell className="w-12 py-1 pr-1 pl-0 @lg:w-14 @lg:pr-2 text-right">
          {canOpen && (
            <button
              type="button"
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              aria-expanded={open}
              aria-controls={detailsId}
              aria-label={`Details of ${resultName(entry)}`}
              onClick={() => setOpen(!open)}
            >
              <ChevronDown
                className={cn(
                  'size-4 transition-transform',
                  open && 'rotate-180',
                )}
                aria-hidden
              />
            </button>
          )}
        </TableCell>
      </TableRow>
      {open && (
        <TableRow id={detailsId} className="hover:bg-transparent">
          <TableCell
            colSpan={3}
            className="pt-1 pr-5 pb-5 pl-15 whitespace-normal @lg:pl-18"
          >
            <ExtensionDetails entry={entry} />
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

export default function ResultsTable({ results }: { results: ReportEntry[] }) {
  return (
    <div className="@container">
      <Table>
        <TableBody>
          {results.map((entry) => (
            <ResultRow key={entry.id} entry={entry} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
