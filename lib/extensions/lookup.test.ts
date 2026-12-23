import { readAnswer, saveAnswer } from './cache';
import { LOOKUP_TIMEOUT_MS, lookupExtensions } from './lookup';
import { parseChromeTitle } from './stores';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./cache', () => ({ readAnswer: vi.fn(), saveAnswer: vi.fn() }));

const ID = 'abcdefghijklmnopabcdefghijklmnop';
const CHROME_URL = `https://chromewebstore.google.com/detail/${ID}`;

const page = (title: string) =>
  new Response(`<html><head><title>${title}</title></head></html>`);
const redirect = (location: string) =>
  new Response(null, { status: 301, headers: { location } });

const edgeMissing = () => new Response('Not Found', { status: 404 });
const edgeFound = () => Response.json({ crxId: ID, name: 'uBlock Origin' });
const chromeMissing = () => page('Chrome Web Store');
const chromeFound = () => page('uBlock Origin - Chrome Web Store');
const down = () => {
  throw new TypeError('fetch failed');
};

/** Answers each store's requests with the given response, or rejects. */
function stubStores(answers: {
  Edge: () => Response;
  Chrome: (url: string) => Response;
}) {
  const fetchMock = vi.fn(async (url: string) =>
    url.startsWith('https://microsoftedge.microsoft.com/')
      ? answers.Edge()
      : answers.Chrome(url),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.mocked(readAnswer).mockReset().mockResolvedValue(null);
  vi.mocked(saveAnswer).mockReset().mockResolvedValue();
});

afterEach(() => vi.useRealTimers());

describe('parseChromeTitle', () => {
  it('removes the store name, but not a dash in the name', () => {
    expect(parseChromeTitle('Tabs - Pro - Chrome Web Store')).toBe(
      'Tabs - Pro',
    );
  });

  it('recognizes the not-found page', () => {
    expect(parseChromeTitle('Chrome Web Store')).toBeNull();
  });

  it.each(['', 'Before you continue'])('rejects the title "%s"', (title) => {
    expect(() => parseChromeTitle(title)).toThrow();
  });
});

describe('lookupExtensions', () => {
  it('returns the store that lists the extension, with its listing URL', async () => {
    stubStores({ Edge: edgeMissing, Chrome: chromeFound });
    expect(await lookupExtensions([ID])).toEqual([
      {
        id: ID,
        status: 'found',
        title: 'uBlock Origin',
        store: 'Chrome',
        url: CHROME_URL,
      },
    ]);
  });

  it('does not ask Chrome about an extension that Edge lists', async () => {
    const fetchMock = stubStores({ Edge: edgeFound, Chrome: chromeFound });
    expect(await lookupExtensions([ID])).toEqual([
      {
        id: ID,
        status: 'found',
        title: 'uBlock Origin',
        store: 'Edge',
        url: `https://microsoftedge.microsoft.com/addons/detail/${ID}`,
      },
    ]);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('reports and keeps "not found" when no store lists it', async () => {
    stubStores({ Edge: edgeMissing, Chrome: chromeMissing });
    const result = { id: ID, status: 'not_found' };
    expect(await lookupExtensions([ID])).toEqual([result]);
    expect(saveAnswer).toHaveBeenCalledExactlyOnceWith(result);
  });

  it.each([
    ['is busy', () => new Response('busy', { status: 429 })],
    ['is down', down],
    ['answers about something else', () => Response.json({ name: 'Other' })],
    ['redirects', () => redirect('http://169.254.169.254/')],
  ])('reports an error and keeps nothing when Edge %s', async (_, Edge) => {
    stubStores({ Edge, Chrome: chromeMissing });
    expect(await lookupExtensions([ID])).toEqual([{ id: ID, status: 'error' }]);
    expect(saveAnswer).not.toHaveBeenCalled();
  });

  it('still finds an extension when Edge is down, but does not keep it', async () => {
    stubStores({ Edge: down, Chrome: chromeFound });
    expect(await lookupExtensions([ID])).toMatchObject([{ status: 'found' }]);
    expect(saveAnswer).not.toHaveBeenCalled();
  });

  it("follows Chrome's redirect to the listing, even one without a name", async () => {
    const target = `https://chromewebstore.google.com/detail/empty-title/${ID}`;
    stubStores({
      Edge: edgeMissing,
      Chrome: (url) =>
        url === target ? page("' - Chrome Web Store") : redirect(target),
    });
    expect(await lookupExtensions([ID])).toMatchObject([
      { status: 'found', title: "'" },
    ]);
  });

  it.each([
    `https://evil.example/detail/x/${ID}`,
    `http://chromewebstore.google.com/detail/x/${ID}`,
    'http://169.254.169.254/latest/meta-data',
    'https://chromewebstore.google.com/category/extensions',
  ])('does not follow a redirect to %s', async (target) => {
    const fetchMock = stubStores({
      Edge: edgeMissing,
      Chrome: () => redirect(target),
    });
    expect(await lookupExtensions([ID])).toEqual([{ id: ID, status: 'error' }]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('answers from the cache without asking the stores', async () => {
    const answer = { id: ID, status: 'not_found' } as const;
    vi.mocked(readAnswer).mockResolvedValue(answer);
    const fetchMock = stubStores({ Edge: edgeFound, Chrome: chromeFound });
    expect(await lookupExtensions([ID])).toEqual([answer]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('asks no store once the request is aborted', async () => {
    const fetchMock = stubStores({ Edge: edgeFound, Chrome: chromeFound });
    expect(await lookupExtensions([ID], AbortSignal.abort())).toEqual([
      { id: ID, status: 'error' },
    ]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('stays within the time the route is given', () => {
    expect(LOOKUP_TIMEOUT_MS).toBeLessThan(60_000);
  });

  it('keeps the input order and limits concurrent requests', async () => {
    const ids = [...'abcdefghijklmnop'].map((letter) => letter.repeat(32));
    let open = 0;
    let mostOpen = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        mostOpen = Math.max(mostOpen, ++open);
        // Later IDs answer sooner.
        const delay = 20 - (url.at(-1)!.charCodeAt(0) - 97);
        await new Promise((resolve) => setTimeout(resolve, delay));
        open--;
        return Response.json({ crxId: url.slice(-32), name: 'Name' });
      }),
    );

    const results = await lookupExtensions(ids);
    expect(results.map((result) => result.id)).toEqual(ids);
    expect(mostOpen).toBe(10);
  });
});
