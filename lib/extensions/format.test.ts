import { flaggedFirst, formatAsTable, summarizeResults } from './format';
import type { ReportEntry } from '@/types/extension';
import { describe, expect, it } from 'vitest';

const found = (title: string): ReportEntry => ({
  id: 'a'.repeat(32),
  status: 'found',
  title,
  store: 'Chrome',
  url: 'https://example.com/a',
});
const missing: ReportEntry = { id: 'b'.repeat(32), status: 'not_found' };
const failed: ReportEntry = { id: 'c'.repeat(32), status: 'error' };
const flagged = (level: 'malicious' | 'caution'): ReportEntry => ({
  id: 'd'.repeat(32),
  status: 'not_found',
  knownAs: 'Bad',
  flags: [{ source: 'List', level, reason: 'Adware' }],
  machines: ['WS-1', 'WS-2'],
});

describe('formatAsTable', () => {
  it('writes a header and one row per result', () => {
    expect(formatAsTable([found('Test'), missing, failed]).split('\n')).toEqual(
      [
        'Extension ID\tName\tStore\tURL',
        `${'a'.repeat(32)}\tTest\tChrome\thttps://example.com/a`,
        `${'b'.repeat(32)}\tNot Found\tNot listed\t`,
        `${'c'.repeat(32)}\tCould not check\tCould not check\t`,
      ],
    );
  });

  it('adds reports and machines when there are any', () => {
    expect(formatAsTable([flagged('malicious')]).split('\n')).toEqual([
      'Extension ID\tName\tStore\tReported as\tMachines',
      `${'d'.repeat(32)}\tBad\tNot listed\tAdware (List)\tWS-1, WS-2`,
    ]);
  });

  it('keeps a title in one cell and out of formulas', () => {
    const [, row] = formatAsTable([found('=HYPERLINK("x")\t\n1')]).split('\n');
    expect(row.split('\t')[1]).toBe(`'=HYPERLINK("x") 1`);
  });
});

describe('summarizeResults', () => {
  it('counts each outcome and leaves out empty ones', () => {
    expect(summarizeResults([found('A'), missing, failed])).toBe(
      '1 found · 1 not found · 1 not checked',
    );
    expect(summarizeResults([missing])).toBe('0 found · 1 not found');
    expect(summarizeResults([found('A')])).toBe('1 found');
    expect(summarizeResults([flagged('caution')])).toBe(
      '1 flagged · 0 found · 1 not found',
    );
  });
});

describe('flaggedFirst', () => {
  it('puts malicious before caution, and keeps the rest in order', () => {
    const [bad, doubtful] = [flagged('malicious'), flagged('caution')];
    expect(flaggedFirst([failed, doubtful, found('A'), bad, missing])).toEqual([
      bad,
      doubtful,
      failed,
      found('A'),
      missing,
    ]);
  });
});
