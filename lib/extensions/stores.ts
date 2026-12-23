import { readPageTitle } from './page-title';
import type { StoreName } from '@/types/extension';

export interface Store {
  name: StoreName;
  /** The listing page that people are linked to. */
  listingUrl: (id: string) => string;
  /**
   * The name the store lists the ID under, or null if it does not list it.
   * Throws on any other answer: not proof that the extension is missing.
   */
  findTitle: (id: string, signal: AbortSignal) => Promise<string | null>;
}

const EDGE_ORIGIN = 'https://microsoftedge.microsoft.com';
const CHROME_ORIGIN = 'https://chromewebstore.google.com';

/**
 * Ends every Chrome listing's page title, as in "Name - Chrome Web Store".
 * Alone, it is the title of the page shown for an ID that is not listed.
 */
const CHROME_PAGE_TITLE = 'Chrome Web Store';

/**
 * Requests a store page without following redirects, so a store cannot send
 * the server to another address.
 */
function request(url: string, signal: AbortSignal): Promise<Response> {
  return fetch(url, { signal, redirect: 'manual', cache: 'no-store' });
}

/** Frees the connection of a response whose body is not needed. */
async function unexpected(store: StoreName, response: Response) {
  await response.body?.cancel();
  return new Error(`${store} responded with ${response.status}`);
}

/** The data behind Edge's own listing page: a few KB, and a real 404. */
async function findEdgeTitle(id: string, signal: AbortSignal) {
  const response = await request(
    `${EDGE_ORIGIN}/addons/getproductdetailsbycrxid/${id}`,
    signal,
  );
  if (response.status === 404) {
    await response.body?.cancel();
    return null;
  }
  if (response.status !== 200) throw await unexpected('Edge', response);

  const product: { crxId?: unknown; name?: unknown } | null =
    await response.json();
  if (product?.crxId !== id || typeof product.name !== 'string') {
    throw new Error('Edge returned unexpected product details');
  }
  return product.name;
}

/** Reads a Chrome listing's name from its page title. */
export function parseChromeTitle(pageTitle: string): string | null {
  if (pageTitle === CHROME_PAGE_TITLE) return null;

  const suffix = ` - ${CHROME_PAGE_TITLE}`;
  if (!pageTitle.endsWith(suffix)) {
    // A consent page, an error page or a redesign: not proof of a listing.
    throw new Error(`Chrome returned an unexpected page: "${pageTitle}"`);
  }
  return pageTitle.slice(0, -suffix.length);
}

/**
 * Chrome has no public API for names, so this reads the listing page.
 *
 * It redirects /detail/<id> to /detail/<name>/<id>, with "empty-title" as the
 * name of an ID that is not listed. Do not take that as "not found": listed
 * extensions named only with punctuation get it too, and hiding those is the
 * last thing this tool should do.
 */
async function findChromeTitle(id: string, signal: AbortSignal) {
  let response = await request(`${CHROME_ORIGIN}/detail/${id}`, signal);

  const location = response.headers.get('location');
  if (response.status >= 300 && response.status < 400 && location) {
    const target = new URL(location, CHROME_ORIGIN);
    if (
      target.origin !== CHROME_ORIGIN ||
      !target.pathname.startsWith('/detail/') ||
      !target.pathname.endsWith(`/${id}`)
    ) {
      await response.body?.cancel();
      throw new Error(`Chrome redirected to ${target.origin}`);
    }
    await response.body?.cancel();
    response = await request(target.href, signal);
  }

  if (response.status === 404) {
    await response.body?.cancel();
    return null;
  }
  if (response.status !== 200) throw await unexpected('Chrome', response);
  return parseChromeTitle(await readPageTitle(response));
}

/**
 * In the order they are asked. The first to list an extension is the one
 * reported, so the cheapest to ask comes first.
 */
export const STORES: readonly Store[] = [
  {
    name: 'Edge',
    listingUrl: (id) => `${EDGE_ORIGIN}/addons/detail/${id}`,
    findTitle: findEdgeTitle,
  },
  {
    name: 'Chrome',
    listingUrl: (id) => `${CHROME_ORIGIN}/detail/${id}`,
    findTitle: findChromeTitle,
  },
];
