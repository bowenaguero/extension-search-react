import { parseInput } from './input';
import { describe, expect, it } from 'vitest';

const ID_1 = 'abcdefghijklmnopabcdefghijklmnop';
const ID_2 = 'bcdefghijklmnopabcdefghijklmnopa';
const FIREFOX = 'uBlock0@raymondhill.net';
const GUID = '{446900e4-71c2-419f-a6a7-df9c091e268b}';

const ids = (text: string) => parseInput(text).ids;
const machines = (text: string) =>
  Object.fromEntries(parseInput(text).machines);

describe('the IDs in the input', () => {
  it('finds IDs among other text, once each and in order', () => {
    const input = `Found these: [${ID_2}], {${ID_1}}!\nand ${ID_2} again`;
    expect(ids(input)).toEqual([ID_2, ID_1]);
  });

  it.each([
    ['empty text', ''],
    ['whitespace', '  \n\t '],
    ['a string that is too short', ID_1.slice(1)],
    ['letters outside a to p', 'qrstuvwxyz1234567890abcdefghijklmno'],
    ['uppercase letters', ID_1.toUpperCase()],
    ['an address in a log', 'login by bowen@example.com from 10.0.0.1'],
    ['a GUID in a log', `Provider ${GUID} started`],
    ['addresses in a table', 'Host,User\nWS-1,bowen@example.com'],
    [
      'user IDs in a table',
      'id,hostname\nbowen@example.com,WS-1\nx@example.com,WS-2',
    ],
    ['a JSON user', '{"id":"bowen@example.com","name":"x"}'],
  ])('finds nothing in %s', (_, input) => {
    expect(ids(input)).toEqual([]);
  });

  it.each([
    ['a list', `${FIREFOX}\r\n${GUID}`],
    [
      'a folder listing',
      `C:\\Profiles\\x\\extensions\\${FIREFOX}.xpi 12 KB\n${GUID}.xpi`,
    ],
    ['about:support', `Name: A\nID: ${FIREFOX}\nName: B\nID: ${GUID}`],
    [
      'extensions.json',
      `{"addons":[{"id":"${FIREFOX}","syncGUID":"${GUID}"},{"id":"${GUID}","syncGUID":"x"}]}`,
    ],
    [
      'a policy',
      `{"${FIREFOX}":{"installation_mode":"blocked"},"${GUID}": { "install_url": "x"}}`,
    ],
    [
      'a table',
      `User,Extension ID\na@example.com,${FIREFOX}\nb@example.com,"${GUID}"`,
    ],
  ])('finds Firefox IDs in %s', (_, input) => {
    expect(ids(input)).toEqual([FIREFOX, GUID]);
  });

  it('says where each ID is', () => {
    const input = `Host,Extension ID\nWS-1,"${FIREFOX}"\nWS-1,${ID_1}`;
    for (const { id, from, to } of parseInput(input).matches) {
      expect(input.slice(from, to)).toBe(id);
    }
  });
});

describe('the machines in the input', () => {
  it.each([
    ['commas', `Hostname,User,ID\n"WS-10",x,${ID_1}\nWS-2,y,${ID_1}`],
    ['tabs', `ID\tDevice Name\n${ID_1}\tWS-10\n${ID_1}\tWS-2\n`],
    ['semicolons', `computer_name;id\r\nWS-10;${ID_1}\r\nWS-2;${ID_1}\r\n`],
    ['repeats', `host,id\nWS-2,${ID_1}\nWS-10,${ID_1}\nWS-2,${ID_1}`],
  ])('reads a table with %s', (_, input) => {
    expect(machines(input)).toEqual({ [ID_1]: ['WS-2', 'WS-10'] });
  });

  it('links every ID in a row, even in one quoted cell', () => {
    const input = `host,extensions\nWS-1,"${ID_1},\n${ID_2}"\nWS-2,${ID_2}`;
    expect(machines(input)).toEqual({
      [ID_1]: ['WS-1'],
      [ID_2]: ['WS-1', 'WS-2'],
    });
    expect(parseInput(input).machineCount).toBe(2);
  });

  it('reads JSON, using the nearest machine', () => {
    const input = JSON.stringify([
      { host: { name: 'x' }, hostname: 'WS-1', extensions: [{ id: ID_1 }] },
      { hostname: 'WS-2', columns: { identifier: FIREFOX } },
    ]);
    expect(machines(input)).toEqual({ [ID_1]: ['WS-1'], [FIREFOX]: ['WS-2'] });
  });

  it('reads JSON lines', () => {
    const input = `{"DeviceName":"WS-1","path":"x/${ID_1}/1.0"}\n{"DeviceName":"WS-2","path":"${ID_1}"}`;
    expect(machines(input)).toEqual({ [ID_1]: ['WS-1', 'WS-2'] });
  });

  it('names no machine in a plain list', () => {
    expect(parseInput(`${ID_1}\n${ID_2}`).machineCount).toBe(0);
  });
});
