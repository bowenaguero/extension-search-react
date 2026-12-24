import { readDelimited } from './delimited';
import { describe, expect, it } from 'vitest';

const values = (text: string, delimiter?: string) =>
  [...readDelimited(text, delimiter)].map((row) =>
    row.map((cell) => cell.value),
  );

describe('readDelimited', () => {
  it.each([
    [
      'a,b\nc,d',
      [
        ['a', 'b'],
        ['c', 'd'],
      ],
    ],
    [
      'a,b\r\n\r\nc,d\r\n',
      [
        ['a', 'b'],
        ['c', 'd'],
      ],
    ],
    ['"a, ""b""\nc",d', [['a, "b"\nc', 'd']]],
    [
      'a,,\n,b',
      [
        ['a', '', ''],
        ['', 'b'],
      ],
    ],
    ['a,', [['a', '']]],
    ['"never closed', [['never closed']]],
    ['\uFEFFa,b', [['a', 'b']]],
    ['', []],
  ])('reads %j', (text, expected) => {
    expect(values(text)).toEqual(expected);
  });

  it('says where a cell is', () => {
    const text = 'x,"a b"\ny,c';
    const [[, quoted], [, plain]] = [...readDelimited(text)];
    expect(text.slice(quoted.from, quoted.to)).toBe('"a b"');
    expect(text.slice(plain.from, plain.to)).toBe('c');
  });
});
