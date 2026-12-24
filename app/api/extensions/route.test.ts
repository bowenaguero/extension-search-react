import { POST } from './route';
import { MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import { lookupExtensions } from '@/lib/extensions/lookup';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/extensions/lookup', () => ({ lookupExtensions: vi.fn() }));
vi.mock('@/lib/threats/lists', () => ({
  loadThreatLists: async () => ({
    flag: (result: object) => ({ ...result, knownAs: 'Bad' }),
    unchecked: ['A list'],
  }),
}));

const ID = 'abcdefghijklmnopabcdefghijklmnop';

const post = (body: string, headers?: HeadersInit) =>
  POST(
    new Request('http://localhost/api/extensions', {
      method: 'POST',
      body,
      headers,
    }),
  );

/** Distinct valid IDs. */
const makeIds = (count: number) =>
  Array.from({ length: count }, (_, index) =>
    index
      .toString(16)
      .padStart(32, '0')
      .replace(/./g, (digit) => String.fromCharCode(97 + parseInt(digit, 16))),
  );

describe('POST /api/extensions', () => {
  beforeEach(() => {
    vi.mocked(lookupExtensions)
      .mockReset()
      .mockResolvedValue([{ id: ID, status: 'not_found' }]);
  });

  it('looks up each ID once and returns the results', async () => {
    const response = await post(JSON.stringify({ ids: [ID, ID] }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      results: [{ id: ID, status: 'not_found', knownAs: 'Bad' }],
      uncheckedLists: ['A list'],
    });
    expect(lookupExtensions).toHaveBeenCalledExactlyOnceWith(
      [ID],
      expect.any(AbortSignal),
    );
  });

  it('accepts the maximum number of IDs', async () => {
    const response = await post(
      JSON.stringify({ ids: makeIds(MAX_EXTENSION_IDS) }),
    );
    expect(response.status).toBe(200);
  });

  it.each([
    ['a body that is not JSON', 'nope'],
    ['a null body', 'null'],
    ['missing ids', '{}'],
    ['ids that are not an array', JSON.stringify({ ids: ID })],
    ['an invalid ID', JSON.stringify({ ids: [ID, '../../evil'] })],
    ['too many IDs', JSON.stringify({ ids: makeIds(MAX_EXTENSION_IDS + 1) })],
  ])('rejects %s', async (_, body) => {
    const response = await post(body);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: expect.any(String) });
    expect(lookupExtensions).not.toHaveBeenCalled();
  });

  it('refuses requests made by other websites', async () => {
    const response = await post(JSON.stringify({ ids: [ID] }), {
      'Sec-Fetch-Site': 'cross-site',
    });
    expect(response.status).toBe(403);
    expect(lookupExtensions).not.toHaveBeenCalled();
  });

  it("accepts the app's own requests", async () => {
    const response = await post(JSON.stringify({ ids: [ID] }), {
      'Sec-Fetch-Site': 'same-origin',
    });
    expect(response.status).toBe(200);
  });
});
