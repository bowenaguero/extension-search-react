import type { ExtensionResult } from '@/types/extension';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const cache = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
  expireTag: vi.fn(),
};
vi.mock('@vercel/functions', () => ({ getCache: () => cache }));

const id = (index: number) =>
  index
    .toString(16)
    .padStart(32, '0')
    .replace(/./g, (digit) => String.fromCharCode(97 + parseInt(digit, 16)));
const filler = (row: (id: string) => string) =>
  Array.from({ length: 600 }, (_, index) => row(id(index + 100))).join('\n');

const MALEXT = `\uFEFFextension_id,name,reason,source,insert_date_fmt,blocklist
${id(1)},"Bad, Extension",Search Hijacking,Store Monitoring,2026-12-01,false
${id(2)},Sloppy,Policy Violation,https://example.com/report,2026-12-02,false
${filler((id) => `${id},Name,Malware,Store Monitoring,2026-12-01,false`)}`;

const MAL_IDS = `"EXTID","EXTID-NAME","DATE-DIS","SOURCE","ARTICLE","THREAT-TYPE"
"${id(2)}","UNKNOWN","2026-01-01","https://a.example","https://b.example","data-theft,spyware"
"${id(1)}","Copy","2026-01-01","https://github.com/toborrm9/malicious_extension_sentry","x","adware"
"${id(3)}","UNKNOWN","2026-01-01","notes","javascript:alert(1)","UNKNOWN"
${filler((id) => `"${id}","Name","2026-01-01","https://a.example","","adware"`)}`;

const missing = (index: number): ExtensionResult => ({
  id: id(index),
  status: 'not_found',
});

/** A fresh module, because it keeps the lists in memory. */
async function load(responses: {
  malext: () => Response;
  malIds: () => Response;
}) {
  vi.resetModules();
  const fetchMock = vi.fn(async (url: string) =>
    url.includes('toborrm9') ? responses.malext() : responses.malIds(),
  );
  vi.stubGlobal('fetch', fetchMock);
  const { loadThreatLists } = await import('./lists');
  return { fetchMock, loadThreatLists };
}

const good = {
  malext: () => new Response(MALEXT),
  malIds: () => new Response(MAL_IDS),
};

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  cache.get.mockReset().mockResolvedValue(undefined);
  cache.set.mockReset().mockResolvedValue(undefined);
});

describe('loadThreatLists', () => {
  it('names and flags what a list reports', async () => {
    const { loadThreatLists } = await load(good);
    const { flag, unchecked } = await loadThreatLists();
    expect(unchecked).toEqual([]);
    expect(flag(missing(1))).toEqual({
      ...missing(1),
      knownAs: 'Bad, Extension',
      flags: [
        {
          source: 'MalExt Sentry',
          level: 'malicious',
          reason: 'Search hijacking',
          date: '2026-12-01',
        },
      ],
    });
    expect(flag(missing(50))).toEqual(missing(50));
  });

  it('puts the worst report first, and calls a violation a caution', async () => {
    const { loadThreatLists } = await load(good);
    const { flag } = await loadThreatLists();
    expect(flag(missing(2)).flags).toMatchObject([
      { level: 'malicious', reason: 'Data theft, spyware' },
      { level: 'caution', reason: 'Policy violation' },
    ]);
  });

  it('keeps only web links', async () => {
    const { loadThreatLists } = await load(good);
    const { flag } = await loadThreatLists();
    expect(flag(missing(3)).flags).toEqual([
      {
        source: 'chrome-mal-ids',
        level: 'malicious',
        reason: 'Reported as malicious',
        date: '2026-01-01',
        url: undefined,
      },
    ]);
  });

  it.each([
    ['is down', () => new Response('', { status: 429 })],
    ['lost a column', () => new Response(MALEXT.replace('reason', 'why'))],
    ['is nearly empty', () => new Response(MALEXT.split('\n', 3).join('\n'))],
  ])('says so when a list %s', async (_, malext) => {
    const { loadThreatLists } = await load({ ...good, malext });
    const { flag, unchecked } = await loadThreatLists();
    expect(unchecked).toEqual(['MalExt Sentry']);
    expect(flag(missing(2)).flags).toHaveLength(1);
  });

  it('downloads once, and shares the lists between instances', async () => {
    const first = await load(good);
    await Promise.all([first.loadThreatLists(), first.loadThreatLists()]);
    await first.loadThreatLists();
    expect(first.fetchMock).toHaveBeenCalledTimes(2);

    const kept = new Map(
      cache.set.mock.calls.map(([key, value]) => [key, value]),
    );
    cache.get.mockImplementation(async (key: string) => kept.get(key));
    const second = await load(good);
    const { flag } = await second.loadThreatLists();
    expect(second.fetchMock).not.toHaveBeenCalled();
    expect(flag(missing(1)).flags).toHaveLength(1);
  });
});
