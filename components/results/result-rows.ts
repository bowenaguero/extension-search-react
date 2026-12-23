import { MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import type { ExtensionResult } from '@/types/extension';

/** A line of the list: an answer, or an ID that doesn't have one yet. */
export type ResultRow =
  ExtensionResult | { id: string; status: 'waiting' | 'checking' };

/** The list follows the input, so an ID added after a lookup shows as waiting. */
export function rowsFor(
  ids: string[],
  results: ExtensionResult[],
  loading: boolean,
): ResultRow[] {
  const answers = new Map(results.map((result) => [result.id, result]));
  return ids.map(
    (id) => answers.get(id) ?? { id, status: loading ? 'checking' : 'waiting' },
  );
}

export function isAnswered(row: ResultRow): row is ExtensionResult {
  return row.status !== 'waiting' && row.status !== 'checking';
}

/** Names only the outcomes that happened, such as "4 found, 1 not listed". */
export function summaryOf(rows: ResultRow[]): string {
  const count = (status: ResultRow['status']) =>
    rows.filter((row) => row.status === status).length;

  if (count('checking') > 0) return 'Checking the Chrome and Edge stores';
  if (rows.length > MAX_EXTENSION_IDS) {
    return `Showing the first ${MAX_EXTENSION_IDS}`;
  }
  if (!rows.some(isAnswered)) return 'Ready to look up';

  const outcomes: [number, string][] = [
    [count('found'), 'found'],
    [count('not_found'), 'not listed'],
    [count('error'), 'not checked'],
    [count('waiting'), 'not looked up yet'],
  ];
  return outcomes
    .filter(([total]) => total > 0)
    .map(([total, label]) => `${total} ${label}`)
    .join(', ');
}
