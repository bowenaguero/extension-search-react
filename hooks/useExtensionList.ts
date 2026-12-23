import { MAX_EXTENSION_IDS, parseExtensionIds } from '@/lib/extensions/ids';
import type { ExtensionResult, LookupResponse } from '@/types/extension';
import { useCallback, useEffect, useRef, useState } from 'react';

export type ExtensionItem = ExtensionResult | { id: string; status: 'loading' };

export interface AddOutcome {
  /** IDs in the text, whether or not they were already listed. */
  found: number;
  /** IDs left out because the list is full. */
  leftOut: number;
}

async function requestLookup(
  ids: string[],
  signal: AbortSignal,
): Promise<ExtensionResult[]> {
  const response = await fetch('/api/extensions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids }),
    signal,
  });
  if (!response.ok) {
    throw new Error(`Lookup failed with status ${response.status}`);
  }
  const { results }: LookupResponse = await response.json();
  return results;
}

/** The list of extensions. Anything added to it looks itself up. */
export function useExtensionList() {
  const [items, setItems] = useState<ExtensionItem[]>([]);
  const requests = useRef(new AbortController());

  useEffect(() => {
    requests.current = new AbortController();
    return () => requests.current.abort();
  }, []);

  const lookUp = useCallback(async (ids: string[]) => {
    const { signal } = requests.current;
    let results: ExtensionResult[] = [];
    try {
      results = await requestLookup(ids, signal);
    } catch (cause) {
      if (!signal.aborted) console.error('Extension lookup failed:', cause);
    }
    if (signal.aborted) return;

    const answers = new Map<string, ExtensionItem>(
      ids.map((id) => [id, { id, status: 'error' }]),
    );
    results.forEach((result) => answers.set(result.id, result));
    setItems((current) => current.map((item) => answers.get(item.id) ?? item));
  }, []);

  const add = useCallback(
    (text: string): AddOutcome => {
      const ids = parseExtensionIds(text);
      const listed = new Set(items.map((item) => item.id));
      const unlisted = ids.filter((id) => !listed.has(id));
      const added = unlisted.slice(0, MAX_EXTENSION_IDS - items.length);

      if (added.length > 0) {
        setItems([
          ...items,
          ...added.map((id) => ({ id, status: 'loading' as const })),
        ]);
        void lookUp(added);
      }
      return { found: ids.length, leftOut: unlisted.length - added.length };
    },
    [items, lookUp],
  );

  const retry = useCallback(() => {
    const failed = items
      .filter((item) => item.status === 'error')
      .map((item) => item.id);
    if (failed.length === 0) return;

    setItems(
      items.map((item) =>
        item.status === 'error' ? { id: item.id, status: 'loading' } : item,
      ),
    );
    void lookUp(failed);
  }, [items, lookUp]);

  const clear = useCallback(() => {
    requests.current.abort();
    requests.current = new AbortController();
    setItems([]);
  }, []);

  return { items, add, retry, clear };
}
