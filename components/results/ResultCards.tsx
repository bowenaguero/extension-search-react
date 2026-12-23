import StoreBadge from './StoreBadge';
import { missingReason } from './result-text';
import type { ExtensionResult } from '@/types/extension';
import { ExternalLink } from 'lucide-react';

const CARD = 'block rounded-md border border-white/10 bg-[#121214] p-2.5';

function CardBody({ result }: { result: ExtensionResult }) {
  const found = result.status === 'found';
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <StoreBadge result={result} />
        {found && (
          <ExternalLink
            className="size-3.5 shrink-0 text-gray-500"
            aria-hidden="true"
          />
        )}
      </div>
      <p
        className={`mt-1.5 truncate text-sm ${found ? 'text-gray-100' : 'text-gray-400'}`}
      >
        {found ? result.title : missingReason(result.status)}
      </p>
      <p className="mt-0.5 truncate font-mono text-xs text-gray-300">
        {result.id}
      </p>
    </>
  );
}

/** Phone layout of the results table. A found card opens its store page. */
export default function ResultCards({
  results,
}: {
  results: ExtensionResult[];
}) {
  return (
    <ul className="space-y-2" aria-label="Extensions">
      {results.map((result) => (
        <li key={result.id}>
          {result.status === 'found' ? (
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`${CARD} focus-visible:outline-2 focus-visible:outline-gray-200`}
            >
              <CardBody result={result} />
            </a>
          ) : (
            <div className={CARD}>
              <CardBody result={result} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
