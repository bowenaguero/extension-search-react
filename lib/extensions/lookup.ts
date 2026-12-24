import { readAnswer, saveAnswer } from './cache';
import { STORES } from './stores';
import type { ExtensionResult, ThreatFlag } from '@/types/extension';

/** For one store's answer about one ID. */
const STORE_TIMEOUT_MS = 10_000;
/** For the whole list. IDs not answered by then are reported as errors. */
export const LOOKUP_TIMEOUT_MS = 40_000;
/** IDs checked at once. Each one asks one store at a time. */
const CONCURRENT_LOOKUPS = 10;

/** Asks each store in turn, until one lists the extension. */
async function askStores(
  id: string,
  signal: AbortSignal,
): Promise<ExtensionResult> {
  let failed = false;
  let flags: ThreatFlag[] | undefined;

  for (const store of STORES) {
    if (!store.hasId(id)) continue;
    if (signal.aborted) return { id, status: 'error' };
    try {
      const reply = await store.find(
        id,
        AbortSignal.any([signal, AbortSignal.timeout(STORE_TIMEOUT_MS)]),
      );
      if (reply === null) continue;
      if (reply.title === undefined) {
        flags = reply.flags;
        continue;
      }

      const result = {
        id,
        status: 'found',
        ...reply,
        store: store.name,
        url: store.listingUrl(id),
      } as const;
      // An earlier store may list it too, so ask that one again next time.
      if (!failed) await saveAnswer(result);
      return result;
    } catch (error) {
      failed = true;
      if (!signal.aborted) {
        console.error(`Lookup of ${id} in ${store.name} failed:`, error);
      }
    }
  }

  if (failed) return { id, status: 'error' };
  const result = { id, status: 'not_found', ...(flags && { flags }) } as const;
  await saveAnswer(result);
  return result;
}

/**
 * Looks up each ID, asking the stores only about those without a recent
 * answer. Results are in the order of `ids`. Aborting `signal` stops the work.
 */
export async function lookupExtensions(
  ids: string[],
  signal?: AbortSignal,
): Promise<ExtensionResult[]> {
  const deadline = AbortSignal.timeout(LOOKUP_TIMEOUT_MS);
  const stop = signal ? AbortSignal.any([signal, deadline]) : deadline;
  const results = new Array<ExtensionResult>(ids.length);
  let next = 0;

  async function worker() {
    while (next < ids.length) {
      const index = next++;
      const id = ids[index];
      results[index] = stop.aborted
        ? { id, status: 'error' }
        : ((await readAnswer(id)) ?? (await askStores(id, stop)));
    }
  }

  await Promise.all(Array.from({ length: CONCURRENT_LOOKUPS }, worker));
  return results;
}
