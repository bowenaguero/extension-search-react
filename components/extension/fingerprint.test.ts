import { cellsOf, hueOf } from './fingerprint';
import { describe, expect, it } from 'vitest';

const ID = 'abcdefghijklmnopabcdefghijklmnop';

describe('fingerprint', () => {
  it('gives an ID the same hue every time, and another ID a different one', () => {
    expect(hueOf(ID)).toBe(hueOf(ID));
    expect(hueOf(ID)).not.toBe(hueOf(`b${ID.slice(1)}`));
  });

  it('mirrors every letter into a full 8 by 8 grid', () => {
    const cells = cellsOf(ID);
    expect(new Set(cells.map(({ x, y }) => `${x},${y}`)).size).toBe(64);
    expect(cells.find(({ x, y }) => x === 0 && y === 0)?.strength).toBe(0);
    expect(cells.find(({ x, y }) => x === 4 && y === 7)?.strength).toBe(1);
  });
});
