import { formatAsTable, summarizeResults } from './format';
import type { ExtensionResult } from '@/types/extension';
import { describe, expect, it } from 'vitest';

const found = (title: string): ExtensionResult => ({
  id: 'a'.repeat(32),
  status: 'found',
  title,
  store: 'Chrome',
  url: 'https://example.com/a',
});
const missing: ExtensionResult = { id: 'b'.repeat(32), status: 'not_found' };
const failed: ExtensionResult = { id: 'c'.repeat(32), status: 'error' };

describe('formatAsTable', () => {
  it('writes a header and one row per result', () => {
    expect(formatAsTable([found('Test'), missing, failed]).split('\n')).toEqual(
      [
        'Extension ID\tName\tStore\tURL',
        `${'a'.repeat(32)}\tTest\tChrome\thttps://example.com/a`,
        `${'b'.repeat(32)}\tNot Found\t\t`,
        `${'c'.repeat(32)}\tCould not check\t\t`,
      ],
    );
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
  });
});
