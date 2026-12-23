import type { ResultRow } from './result-rows';
import Fingerprint from '@/components/extension/Fingerprint';
import type { StoreName } from '@/types/extension';
import { ExternalLink, TriangleAlert } from 'lucide-react';
import Image from 'next/image';

const STORE_LOGOS: Record<StoreName, string> = {
  Chrome: '/images/Chrome_Logo.svg',
  Edge: '/images/Edge_Logo.svg',
};

function Answer({ row }: { row: ResultRow }) {
  switch (row.status) {
    case 'found':
      return (
        <a
          href={row.url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm font-medium outline-none group-hover:underline group-hover:underline-offset-4 after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {row.title}
        </a>
      );
    case 'not_found':
      return (
        <span className="text-muted-foreground">
          Not listed in the Chrome or Edge store
        </span>
      );
    case 'error':
      return (
        <span className="flex items-center gap-1.5 text-destructive">
          <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />A
          store didn’t answer. Look it up again
        </span>
      );
    case 'checking':
      return (
        <span className="checking-bar my-1.5 block h-3 w-40 rounded-sm">
          <span className="sr-only">Checking</span>
        </span>
      );
    case 'waiting':
      return <span className="text-muted-foreground">Not looked up yet</span>;
  }
}

interface ResultItemProps {
  row: ResultRow;
  index: number;
}

/** The name leads because it is the answer. The ID backs it up. */
export default function ResultItem({ row, index }: ResultItemProps) {
  const answered = row.status !== 'waiting' && row.status !== 'checking';

  return (
    <li
      className={`group relative flex items-center gap-4 rounded-lg px-3 py-2.5 lg:px-4 ${row.status === 'found' ? 'hover:bg-accent' : ''}`}
    >
      <Fingerprint id={row.id} />
      <div className="min-w-0 flex-1">
        <div
          key={row.status}
          className={`text-base leading-6 break-words ${answered ? 'resolve' : ''}`}
          style={{ animationDelay: `${Math.min(index, 20) * 25}ms` }}
        >
          <Answer row={row} />
        </div>
        <p className="truncate font-mono text-xs leading-5 text-muted-foreground">
          {row.id}
        </p>
      </div>
      {row.status === 'found' && (
        <span className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
          <Image
            src={STORE_LOGOS[row.store]}
            alt={`${row.store} store`}
            width={18}
            height={18}
          />
          <span className="hidden sm:inline" aria-hidden="true">
            {row.store}
          </span>
          <ExternalLink className="hidden size-4 sm:block" aria-hidden="true" />
        </span>
      )}
    </li>
  );
}
