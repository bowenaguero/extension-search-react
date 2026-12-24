import { isExtensionId, MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import { lookupExtensions } from '@/lib/extensions/lookup';
import { loadThreatLists } from '@/lib/threats/lists';
import type { LookupResponse } from '@/types/extension';

/** In seconds. Leaves room to answer after `LOOKUP_TIMEOUT_MS`. */
export const maxDuration = 60;

function refuse(status: number, error: string) {
  return Response.json({ error }, { status });
}

const badRequest = (error: string) => refuse(400, error);

export async function POST(request: Request) {
  // Browsers set this header and pages cannot change it. Without the check,
  // any site could spend its visitors' rate limits on lookups.
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return refuse(403, 'Requests from other websites are not allowed.');
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest('The request body must be JSON.');
  }

  const ids = (body as { ids?: unknown } | null)?.ids;
  if (!Array.isArray(ids) || !ids.every(isExtensionId)) {
    return badRequest('"ids" must be an array of extension IDs.');
  }

  const uniqueIds = [...new Set(ids)];
  if (uniqueIds.length > MAX_EXTENSION_IDS) {
    return badRequest(`Send at most ${MAX_EXTENSION_IDS} extension IDs.`);
  }

  const [results, threats] = await Promise.all([
    lookupExtensions(uniqueIds, request.signal),
    loadThreatLists(),
  ]);
  const response: LookupResponse = {
    results: results.map(threats.flag),
    uncheckedLists: threats.unchecked,
  };
  return Response.json(response);
}
