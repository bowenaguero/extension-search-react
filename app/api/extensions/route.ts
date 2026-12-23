import { isExtensionId, MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import { lookupExtensions } from '@/lib/extensions/lookup';
import type { LookupResponse } from '@/types/extension';

function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

export async function POST(request: Request) {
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

  const response: LookupResponse = {
    results: await lookupExtensions(uniqueIds),
  };
  return Response.json(response);
}
