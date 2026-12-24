import { type Cell, readDelimited } from '@/lib/delimited';
import type { ThreatFlag } from '@/types/extension';

export interface ThreatEntry extends Omit<ThreatFlag, 'source'> {
  name?: string;
}

export interface ThreatSource {
  name: string;
  /** Where people can read about the list. */
  homepage: string;
  dataUrl: string;
  /** Reads one row, or returns null for one that says nothing by itself. */
  readRow: (row: Record<string, string>) => [string, ThreatEntry] | null;
  /** Columns that must be there for the rows to mean what we think. */
  columns: string[];
}

/** Both lists are CC BY 4.0, so the page and the README must credit them. */
export const THREAT_SOURCES: readonly ThreatSource[] = [
  {
    name: 'MalExt Sentry',
    homepage: 'https://github.com/toborrm9/malicious_extension_sentry',
    dataUrl:
      'https://raw.githubusercontent.com/toborrm9/malicious_extension_sentry/main/malicious_extensions_detailed.csv',
    columns: ['extension_id', 'name', 'reason', 'source', 'insert_date_fmt'],
    readRow: (row) => [
      row.extension_id,
      {
        name: row.name || undefined,
        level: MALICIOUS_REASONS.has(row.reason.toLowerCase())
          ? 'malicious'
          : 'caution',
        reason: sentenceCase(row.reason) || 'Listed without a reason',
        date: readDay(row.insert_date_fmt),
        url: readUrl(row.source),
      },
    ],
  },
  {
    name: 'chrome-mal-ids',
    homepage: 'https://github.com/The-Privacy-Commons-Institute/chrome-mal-ids',
    dataUrl:
      'https://raw.githubusercontent.com/The-Privacy-Commons-Institute/chrome-mal-ids/master/data/current-list-meta.csv',
    columns: [
      'EXTID',
      'EXTID-NAME',
      'DATE-DIS',
      'SOURCE',
      'ARTICLE',
      'THREAT-TYPE',
    ],
    readRow: (row) => {
      // Copied from MalExt Sentry, so it is not a second opinion.
      if (row.SOURCE.includes('malicious_extension_sentry')) return null;
      const threat = row['THREAT-TYPE'].toLowerCase();
      return [
        row.EXTID,
        {
          name:
            row['EXTID-NAME'].toUpperCase() === 'UNKNOWN'
              ? undefined
              : row['EXTID-NAME'] || undefined,
          level: 'malicious',
          reason:
            threat && threat !== 'unknown'
              ? sentenceCase(threat.replace(/-/g, ' ').replace(/,\s*/g, ', '))
              : 'Reported as malicious',
          date: readDay(row['DATE-DIS']),
          url: readUrl(row.ARTICLE) ?? readUrl(row.SOURCE),
        },
      ];
    },
  },
];

/** MalExt Sentry's other reasons, like a policy violation, are not proof. */
const MALICIOUS_REASONS = new Set([
  'malware',
  'adware',
  'spyware',
  'search hijacking',
  'bundling unwanted software',
  'potentially unwanted software',
]);

const sentenceCase = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

const readDay = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;

const readUrl = (value: string) =>
  /^https:\/\/\S+$/.test(value) ? value : undefined;

/** A list this short means its format changed, not that threats went away. */
const MIN_ENTRIES = 500;

export function parseThreatList(
  source: ThreatSource,
  csv: string,
): Map<string, ThreatEntry> {
  const rows = readDelimited(csv);
  const [first = []] = [rows.next().value as Cell[] | undefined];
  const header = first.map((cell) => cell.value);
  const missing = source.columns.filter((name) => !header.includes(name));
  if (missing.length > 0) {
    throw new Error(`${source.name} has no column ${missing.join(', ')}`);
  }

  const entries = new Map<string, ThreatEntry>();
  for (const cells of rows) {
    const row = Object.fromEntries(
      header.map((name, index) => [name, cells[index]?.value ?? '']),
    );
    const entry = source.readRow(row);
    if (entry && /^[a-p]{32}$/.test(entry[0])) entries.set(...entry);
  }
  if (entries.size < MIN_ENTRIES) {
    throw new Error(`${source.name} has only ${entries.size} entries`);
  }
  return entries;
}
