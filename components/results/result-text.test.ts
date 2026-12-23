import { resultCounts } from './result-text';
import { describe, expect, it } from 'vitest';

describe('resultCounts', () => {
  it('leaves out the kinds that did not happen', () => {
    expect(resultCounts([{ id: 'a', status: 'not_found' }])).toBe(
      '0 found · 1 not found',
    );
  });

  it('counts unchecked extensions apart from missing ones', () => {
    expect(
      resultCounts([
        { id: 'a', status: 'not_found' },
        { id: 'b', status: 'error' },
      ]),
    ).toBe('0 found · 1 not found · 1 not checked');
  });
});
