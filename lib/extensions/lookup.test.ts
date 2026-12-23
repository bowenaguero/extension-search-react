import { lookupExtensions, parseListingTitle } from './lookup';
import { STORES } from './stores';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const [edge, chrome] = STORES;
const ID = 'abcdefghijklmnopabcdefghijklmnop';

const page = (title: string) =>
  `<html><head><title>${title}</title></head><body><svg><title>Opt-Out Icon</title></svg></body></html>`;

/** Answers each store's requests with the given response, or rejects. */
function stubStores(answers: Record<'Edge' | 'Chrome', () => Response>) {
  const fetchMock = vi.fn(async (url: string) =>
    url.startsWith('https://microsoftedge.microsoft.com/')
      ? answers.Edge()
      : answers.Chrome(),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const edgeMissing = () => new Response(page('Microsoft Edge Add-ons'));
const chromeMissing = () => new Response(page('Chrome Web Store'));
const chromeFound = () =>
  new Response(page('uBlock Origin - Chrome Web Store'));

describe('parseListingTitle', () => {
  it('removes the store name', () => {
    expect(
      parseListingTitle(page('uBlock Origin - Chrome Web Store'), chrome),
    ).toBe('uBlock Origin');
  });

  it('keeps a dash that is part of the name', () => {
    expect(
      parseListingTitle(page('Tabs - Pro - Microsoft Edge Add-ons'), edge),
    ).toBe('Tabs - Pro');
  });

  it('decodes HTML entities', () => {
    expect(
      parseListingTitle(page('Tom &amp; Jerry - Chrome Web Store'), chrome),
    ).toBe('Tom & Jerry');
  });

  it("recognizes each store's not-found page", () => {
    expect(parseListingTitle(page('Chrome Web Store'), chrome)).toBeNull();
    expect(parseListingTitle(page('Microsoft Edge Add-ons'), edge)).toBeNull();
  });

  it.each([
    ['without a title', '<html></html>'],
    ['with an unfamiliar title', page('Before you continue')],
  ])('rejects a page %s', (_, html) => {
    expect(() => parseListingTitle(html, chrome)).toThrow();
  });
});

describe('lookupExtensions', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('returns the store that lists the extension, with its listing URL', async () => {
    stubStores({ Edge: edgeMissing, Chrome: chromeFound });
    expect(await lookupExtensions([ID])).toEqual([
      {
        id: ID,
        status: 'found',
        title: 'uBlock Origin',
        store: 'Chrome',
        url: `https://chromewebstore.google.com/detail/${ID}`,
      },
    ]);
  });

  it('prefers Edge when both stores list the extension', async () => {
    stubStores({
      Edge: () => new Response(page('uBlock Origin - Microsoft Edge Add-ons')),
      Chrome: chromeFound,
    });
    expect(await lookupExtensions([ID])).toMatchObject([{ store: 'Edge' }]);
  });

  it('reports not found when no store lists it', async () => {
    stubStores({
      Edge: edgeMissing,
      Chrome: () => new Response(null, { status: 404 }),
    });
    expect(await lookupExtensions([ID])).toEqual([
      { id: ID, status: 'not_found' },
    ]);
  });

  it('reports an error, not "not found", when a store could not be checked', async () => {
    stubStores({
      Edge: () => new Response('busy', { status: 429 }),
      Chrome: chromeMissing,
    });
    expect(await lookupExtensions([ID])).toEqual([{ id: ID, status: 'error' }]);
  });

  it('still finds an extension when the other store is down', async () => {
    stubStores({
      Edge: () => {
        throw new TypeError('fetch failed');
      },
      Chrome: chromeFound,
    });
    expect(await lookupExtensions([ID])).toMatchObject([{ status: 'found' }]);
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
        return chromeFound();
      }),
    );

    const results = await lookupExtensions(ids);
    expect(results.map((result) => result.id)).toEqual(ids);
    expect(mostOpen).toBe(20);
  });
});
