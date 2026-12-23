import { isExtensionId, parseExtensionIds } from './ids';
import { describe, expect, it } from 'vitest';

const ID_1 = 'abcdefghijklmnopabcdefghijklmnop';
const ID_2 = 'bcdefghijklmnopabcdefghijklmnopa';

describe('parseExtensionIds', () => {
  it('finds IDs among other text, in order', () => {
    const input = `Found these: [${ID_2}], {${ID_1}}!\nand nothing else`;
    expect(parseExtensionIds(input)).toEqual([ID_2, ID_1]);
  });

  it('returns each ID once', () => {
    expect(parseExtensionIds(`${ID_1} ${ID_2} ${ID_1}`)).toEqual([ID_1, ID_2]);
  });

  it.each([
    ['empty text', ''],
    ['whitespace', '  \n\t '],
    ['a string that is too short', ID_1.slice(1)],
    ['letters outside a to p', 'qrstuvwxyz1234567890abcdefghijklmno'],
    ['uppercase letters', ID_1.toUpperCase()],
  ])('finds nothing in %s', (_, input) => {
    expect(parseExtensionIds(input)).toEqual([]);
  });
});

describe('isExtensionId', () => {
  it('accepts an ID', () => {
    expect(isExtensionId(ID_1)).toBe(true);
    expect(isExtensionId(ID_1)).toBe(true);
  });

  it.each([`${ID_1}a`, `../${ID_1}`, '', 42, null, [ID_1]])(
    'rejects %j',
    (value) => {
      expect(isExtensionId(value)).toBe(false);
    },
  );
});
