import { readAnswer, saveAnswer } from './cache';
import { getCache } from '@vercel/functions';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@vercel/functions', () => ({ getCache: vi.fn() }));

const ID = 'abcdefghijklmnopabcdefghijklmnop';
const answer = { id: ID, status: 'not_found' } as const;

const cache = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
  expireTag: vi.fn(),
};

describe('the lookup cache', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(getCache).mockReturnValue(cache);
    cache.get.mockReset();
    cache.set.mockReset();
  });

  it('returns a kept answer, or null', async () => {
    cache.get.mockResolvedValueOnce(answer).mockResolvedValueOnce(undefined);
    expect(await readAnswer(ID)).toEqual(answer);
    expect(await readAnswer(ID)).toBeNull();
  });

  it('keeps "not found" for less time than a listing', async () => {
    await saveAnswer(answer);
    await saveAnswer({
      id: ID,
      status: 'found',
      title: 'Name',
      store: 'Edge',
      url: 'https://example.com',
    });
    const [missing, found] = cache.set.mock.calls.map((call) => call[2].ttl);
    expect(missing).toBeLessThan(found);
  });

  it('does not fail a lookup when the cache is down', async () => {
    cache.get.mockRejectedValue(new Error('down'));
    cache.set.mockRejectedValue(new Error('down'));
    expect(await readAnswer(ID)).toBeNull();
    await expect(saveAnswer(answer)).resolves.toBeUndefined();
  });
});
