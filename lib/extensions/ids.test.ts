import { isExtensionId } from './ids';
import { describe, expect, it } from 'vitest';

const ID_1 = 'abcdefghijklmnopabcdefghijklmnop';

describe('isExtensionId', () => {
  it('accepts an ID', () => {
    expect(isExtensionId(ID_1)).toBe(true);
    expect(isExtensionId(ID_1)).toBe(true);
  });

  it.each([
    'uBlock0@raymondhill.net',
    '@testpilot-containers',
    '{446900e4-71c2-419f-a6a7-df9c091e268b}',
  ])('accepts the Firefox ID %s', (id) => {
    expect(isExtensionId(id)).toBe(true);
  });

  it.each([
    `${ID_1}a`,
    `../${ID_1}`,
    '',
    'a/../b@c',
    'a@b/c',
    'a@b\n',
    42,
    null,
    [ID_1],
  ])('rejects %j', (value) => {
    expect(isExtensionId(value)).toBe(false);
  });
});
