import StoreBadge from './StoreBadge';
import { missingReason } from './result-text';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { ExtensionResult } from '@/types/extension';
import { ExternalLink } from 'lucide-react';

const HEAD = 'px-3 text-xs font-medium text-gray-400';

export default function ResultsTable({
  results,
}: {
  results: ExtensionResult[];
}) {
  return (
    <div className="overflow-hidden rounded-md border border-white/8 bg-gray-950">
      <Table aria-label="Extensions">
        <TableHeader>
          <TableRow className="border-white/8 hover:bg-transparent">
            <TableHead className={`w-32 ${HEAD}`}>Store</TableHead>
            <TableHead className={`w-80 ${HEAD}`}>Extension ID</TableHead>
            <TableHead className={HEAD}>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map((result) => (
            <TableRow
              key={result.id}
              className="border-white/10 hover:bg-white/[0.035]"
            >
              <TableCell className="px-3 py-1.5">
                <StoreBadge result={result} />
              </TableCell>
              <TableCell
                className={`truncate px-3 py-1.5 font-mono text-[13px] ${result.status === 'found' ? 'text-gray-100' : 'text-gray-400'}`}
                title={result.id}
              >
                {result.id}
              </TableCell>
              <TableCell className="px-3 py-1.5 text-sm">
                {result.status === 'found' ? (
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={result.title}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-sm text-gray-100 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-200"
                  >
                    <span className="truncate">{result.title}</span>
                    <ExternalLink
                      className="size-3.5 shrink-0 text-gray-500"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <span className="block truncate text-gray-400">
                    {missingReason(result.status)}
                  </span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
