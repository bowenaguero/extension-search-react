import { describeAccess } from './access';
import type { ReportEntry } from '@/types/extension';

/**
 * Store titles are written by extension authors, so keep one from adding
 * cells or being run as a formula when it is pasted into a spreadsheet.
 */
function toCell(value: string): string {
  const text = value.replace(/\s+/g, ' ').trim();
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}

/** The extension's name, or what to say instead of it. */
export function resultName(entry: ReportEntry): string {
  if (entry.status === 'found') return entry.title;
  return (
    entry.knownAs ??
    (entry.status === 'not_found' ? 'Not Found' : 'Could not check')
  );
}

const COLUMNS: [name: string, read: (entry: ReportEntry) => string][] = [
  ['Extension ID', (entry) => entry.id],
  ['Name', resultName],
  [
    'Store',
    (entry) =>
      entry.status === 'found'
        ? entry.store
        : entry.status === 'not_found'
          ? 'Not listed'
          : 'Could not check',
  ],
  [
    'Reported as',
    (entry) =>
      (entry.flags ?? [])
        .map((flag) => `${flag.reason} (${flag.source})`)
        .join('; '),
  ],
  [
    'Can access',
    (entry) =>
      (entry.status === 'found' ? (describeAccess(entry) ?? []) : [])
        .map((statement) => statement.text)
        .join('; '),
  ],
  ['Machines', (entry) => (entry.machines ?? []).join(', ')],
  ['URL', (entry) => (entry.status === 'found' ? entry.url : '')],
];

/**
 * Tab-separated, which pastes as a table into spreadsheets and tickets.
 * Columns that would be empty all the way down are left out.
 */
export function formatAsTable(entries: ReportEntry[]): string {
  const columns = COLUMNS.map(([name, read]) => ({
    name,
    cells: entries.map((entry) => toCell(read(entry))),
  })).filter(({ cells }) => cells.some(Boolean));

  return [
    columns.map(({ name }) => name),
    ...entries.map((_, row) => columns.map(({ cells }) => cells[row])),
  ]
    .map((row) => row.join('\t'))
    .join('\n');
}

/** Such as "2 flagged · 6 found · 1 not found", leaving out what is zero. */
export function summarizeResults(entries: ReportEntry[]): string {
  const count = (status: ReportEntry['status']) =>
    entries.filter((entry) => entry.status === status).length;
  const flagged = entries.filter((entry) => entry.flags).length;

  return [
    flagged > 0 && `${flagged} flagged`,
    `${count('found')} found`,
    count('not_found') > 0 && `${count('not_found')} not found`,
    count('error') > 0 && `${count('error')} not checked`,
  ]
    .filter(Boolean)
    .join(' · ');
}

const flagRank = (entry: ReportEntry) =>
  !entry.flags ? 2 : entry.flags[0].level === 'malicious' ? 0 : 1;

/** Puts what needs attention first, and keeps the order of the rest. */
export function flaggedFirst(entries: ReportEntry[]): ReportEntry[] {
  return [...entries].sort((a, b) => flagRank(a) - flagRank(b));
}
