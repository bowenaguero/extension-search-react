import { STORES, type Store } from './stores';
import type { ExtensionResult } from '@/types/extension';
import { Parser } from 'htmlparser2';

const REQUEST_TIMEOUT_MS = 10_000;
/** IDs checked at once. Each one makes a request to every store. */
const CONCURRENT_LOOKUPS = 10;

/** The document's title. Inline SVG icons have <title> elements too. */
function readPageTitle(html: string): string {
  let title = '';
  let inTitle = false;
  const parser = new Parser({
    onopentagname(name) {
      inTitle = name === 'title';
    },
    ontext(text) {
      if (inTitle) title += text;
    },
    onclosetag(name) {
      if (name === 'title') parser.pause();
    },
  });
  parser.end(html);
  return title.trim();
}

/**
 * Reads the extension's name from a listing page, or null if the page is the
 * store's "no such listing" page.
 */
export function parseListingTitle(html: string, store: Store): string | null {
  const pageTitle = readPageTitle(html);
  if (!pageTitle) {
    throw new Error(`${store.name} returned a page without a title`);
  }
  if (pageTitle === store.notFoundTitle) return null;

  // "Name - Store". The name itself can contain " - ".
  const separator = pageTitle.lastIndexOf(' - ');
  return separator === -1 ? pageTitle : pageTitle.slice(0, separator);
}

async function lookupInStore(
  id: string,
  store: Store,
): Promise<ExtensionResult> {
  const url = store.listingUrl(id);
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (response.status === 404) return { id, status: 'not_found' };
    if (!response.ok) {
      throw new Error(`${store.name} responded with ${response.status}`);
    }

    const title = parseListingTitle(await response.text(), store);
    return title === null
      ? { id, status: 'not_found' }
      : { id, status: 'found', title, store: store.name, url };
  } catch (error) {
    console.error(`Lookup of ${id} in ${store.name} failed:`, error);
    return { id, status: 'error' };
  }
}

async function lookupExtension(id: string): Promise<ExtensionResult> {
  const results = await Promise.all(
    STORES.map((store) => lookupInStore(id, store)),
  );
  return (
    results.find((result) => result.status === 'found') ??
    results.find((result) => result.status === 'error') ?? {
      id,
      status: 'not_found',
    }
  );
}

/** Looks up each ID in every store. Results are in the order of `ids`. */
export async function lookupExtensions(
  ids: string[],
): Promise<ExtensionResult[]> {
  const results = new Array<ExtensionResult>(ids.length);
  let next = 0;

  async function worker() {
    while (next < ids.length) {
      const index = next++;
      results[index] = await lookupExtension(ids[index]);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENT_LOOKUPS }, worker));
  return results;
}
