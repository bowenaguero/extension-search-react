import { rowsFor, summaryOf } from './result-rows';
import type { ExtensionResult } from '@/types/extension';
import { describe, expect, it } from 'vitest';

const missing: ExtensionResult = { id: 'a', status: 'not_found' };
const failed: ExtensionResult = { id: 'b', status: 'error' };

describe('rowsFor', () => {
  it('follows the input: new IDs wait and removed IDs go', () => {
    expect(rowsFor(['c', 'a'], [missing, failed], false)).toEqual([
      { id: 'c', status: 'waiting' },
      missing,
    ]);
  });

  it('marks IDs as checking while a lookup runs', () => {
    expect(rowsFor(['a'], [], true)).toEqual([{ id: 'a', status: 'checking' }]);
  });
});

describe('summaryOf', () => {
  it('counts unchecked extensions apart from unlisted ones', () => {
    expect(summaryOf([missing, failed, { id: 'c', status: 'waiting' }])).toBe(
      '1 not listed, 1 not checked, 1 not looked up yet',
    );
  });

  it('says what happens next before a lookup', () => {
    expect(summaryOf([{ id: 'c', status: 'waiting' }])).toBe(
      'Ready to look up',
    );
  });
});
