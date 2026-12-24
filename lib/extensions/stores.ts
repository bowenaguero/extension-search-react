import { isChromiumId, isFirefoxId } from './ids';
import { readManifestAccess, sortAccess } from './manifest';
import { readStorePage } from './store-page';
import type {
  ExtensionDetails,
  StoreName,
  ThreatFlag,
} from '@/types/extension';

export interface Listing extends ExtensionDetails {
  title: string;
}

/** A store's reply about an ID that it knows, but does not list. */
export interface Unlisted {
  title?: undefined;
  flags: ThreatFlag[];
}

export interface Store {
  name: StoreName;
  /** Whether the store's extensions have IDs like this one. */
  hasId: (id: string) => boolean;
  /** The listing page that people are linked to. */
  listingUrl: (id: string) => string;
  /**
   * The store's listing for the ID, or null if there is none. Throws on any
   * other answer: not proof that the extension is missing.
   */
  find: (id: string, signal: AbortSignal) => Promise<Listing | Unlisted | null>;
}

const EDGE_ORIGIN = 'https://microsoftedge.microsoft.com';
const CHROME_ORIGIN = 'https://chromewebstore.google.com';
const FIREFOX_ORIGIN = 'https://addons.mozilla.org';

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

// The stores do not document these fields, or may stop sending one. A detail
// of the wrong type is left out, so it never costs the answer itself.
const text = (value: unknown) =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;
const count = (value: unknown) =>
  typeof value === 'number' && value >= 0 ? value : undefined;
/** From seconds since 1970, or an ISO date. */
function day(value: unknown): string | undefined {
  const date =
    typeof value === 'number'
      ? new Date(value * 1000)
      : new Date(typeof value === 'string' ? value : NaN);
  return Number.isNaN(date.getTime())
    ? undefined
    : date.toISOString().slice(0, 10);
}

/** The data behind Edge's own listing page: a few KB, and a real 404. */
async function findInEdge(
  id: string,
  signal: AbortSignal,
): Promise<Listing | null> {
  const response = await request(
    `${EDGE_ORIGIN}/addons/getproductdetailsbycrxid/${id}`,
    signal,
  );
  if (response.status === 404) {
    await response.body?.cancel();
    return null;
  }
  if (response.status !== 200) throw await unexpected('Edge', response);

  const product: Record<string, unknown> | null = await response.json();
  if (product?.crxId !== id || typeof product.name !== 'string') {
    throw new Error('Edge returned unexpected product details');
  }
  return {
    title: product.name,
    developer: text(product.developer),
    users: count(product.activeInstallCount),
    version: text(product.version),
    updated: day(product.lastUpdateDate),
    ...readManifestAccess(product.manifest),
  };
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
 * Reads a listing's details from the data the Chrome page is built from. Its
 * fields have no names, only places, so expect Google to move them someday.
 */
export function parseChromeDetails(page: string, id: string): ExtensionDetails {
  const blocks = page.matchAll(
    /AF_initDataCallback\(\{key: '[^']*', hash: '[^']*', data:([\s\S]*?), sideChannel: \{\}\}\);<\/script>/g,
  );
  for (const [, json] of blocks) {
    let data: unknown;
    try {
      data = JSON.parse(json);
    } catch {
      continue;
    }
    if (!Array.isArray(data) || !Array.isArray(data[0]) || data[0][0] !== id) {
      continue;
    }
    const [item] = data;
    return {
      developer: text(data[10]?.[5]) ?? text(data[10]?.[0]),
      users: count(item[14]),
      version: text(data[13]),
      updated: day(data[14]?.[0]),
      ...readManifestAccess(item[18]),
    };
  }
  console.error(`The Chrome listing of ${id} has no readable details`);
  return {};
}

/**
 * Chrome has no public API for names, so this reads the listing page.
 *
 * It redirects /detail/<id> to /detail/<name>/<id>, with "empty-title" as the
 * name of an ID that is not listed. Do not take that as "not found": listed
 * extensions named only with punctuation get it too, and hiding those is the
 * last thing this tool should do.
 */
async function findInChrome(
  id: string,
  signal: AbortSignal,
): Promise<Listing | null> {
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
  const page = await readStorePage(
    response,
    (title) => title !== CHROME_PAGE_TITLE,
  );
  const title = parseChromeTitle(page.title);
  return title === null
    ? null
    : { title, ...parseChromeDetails(page.rest, id) };
}

/** A name in English, or else in the add-on's own language. */
function localized(value: unknown): string | undefined {
  if (typeof value === 'string') return text(value);
  if (!value || typeof value !== 'object') return undefined;
  const names = value as Record<string, unknown>;
  return (
    text(names['en-US']) ??
    text(names[String(names._default)]) ??
    Object.entries(names)
      .filter(([locale]) => locale !== '_default')
      .map(([, name]) => text(name))
      .find(Boolean)
  );
}

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];

/** https://mozilla.github.io/addons-server/topics/api/addons.html#detail */
async function findInFirefox(
  id: string,
  signal: AbortSignal,
): Promise<Listing | Unlisted | null> {
  const response = await request(
    `${FIREFOX_ORIGIN}/api/v5/addons/addon/${encodeURIComponent(id)}/?lang=en-US`,
    signal,
  );
  if (response.status === 404) {
    await response.body?.cancel();
    return null;
  }
  // Mozilla knows the add-on, but it is not public.
  if (response.status === 401 || response.status === 403) {
    const reply: Record<string, unknown> | null = await response
      .json()
      .catch(() => null);
    if (typeof reply?.is_disabled_by_mozilla !== 'boolean') {
      throw new Error(`Firefox responded with ${response.status}`);
    }
    return reply.is_disabled_by_mozilla
      ? {
          flags: [
            {
              source: 'Mozilla',
              level: 'caution',
              reason: 'Disabled by Mozilla',
            },
          ],
        }
      : null;
  }
  if (response.status !== 200) throw await unexpected('Firefox', response);

  const addon = await response.json();
  const title = localized(addon?.name);
  if (addon?.guid !== id || !title) {
    throw new Error('Firefox returned unexpected add-on details');
  }
  const file = addon.current_version?.file;
  return {
    title,
    developer: text(
      Array.isArray(addon.authors)
        ? addon.authors
            .map((author: { name?: string }) => author.name)
            .join(', ')
        : undefined,
    ),
    users: count(addon.average_daily_users),
    version: text(addon.current_version?.version),
    updated: day(addon.last_updated),
    ...(file &&
      sortAccess(
        strings(file.permissions),
        strings(file.host_permissions),
        strings(file.optional_permissions),
      )),
  };
}

/**
 * In the order they are asked. The first to list an extension is the one
 * reported, so the cheapest to ask comes first.
 */
export const STORES: readonly Store[] = [
  {
    name: 'Edge',
    hasId: isChromiumId,
    listingUrl: (id) => `${EDGE_ORIGIN}/addons/detail/${id}`,
    find: findInEdge,
  },
  {
    name: 'Chrome',
    hasId: isChromiumId,
    listingUrl: (id) => `${CHROME_ORIGIN}/detail/${id}`,
    find: findInChrome,
  },
  {
    name: 'Firefox',
    hasId: isFirefoxId,
    listingUrl: (id) =>
      `${FIREFOX_ORIGIN}/firefox/addon/${encodeURIComponent(id)}/`,
    find: findInFirefox,
  },
];
