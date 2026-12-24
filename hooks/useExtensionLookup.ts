import { flaggedFirst } from '@/lib/extensions/format';
import { MAX_EXTENSION_IDS } from '@/lib/extensions/ids';
import { parseInput } from '@/lib/extensions/input';
import type { LookupResponse, ReportEntry } from '@/types/extension';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

class RateLimitError extends Error {}

async function requestLookup(
  ids: string[],
  signal: AbortSignal,
): Promise<LookupResponse> {
  const response = await fetch('/api/extensions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids }),
    signal,
  });
  if (response.status === 429) throw new RateLimitError('Rate limited');
  if (!response.ok) {
    throw new Error(`Lookup failed with status ${response.status}`);
  }
  return response.json();
}

/** The ID input, and the state of the lookup it is submitted to. */
export function useExtensionLookup() {
  const [text, setText] = useState('');
  const [results, setResults] = useState<ReportEntry[]>([]);
  const [uncheckedLists, setUncheckedLists] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeRequest = useRef<AbortController | null>(null);

  const { ids, machines, machineCount } = useMemo(
    () => parseInput(text),
    [text],
  );
  const overLimit = ids.length > MAX_EXTENSION_IDS;

  useEffect(() => () => activeRequest.current?.abort(), []);

  /** Adds to the text already there, so importing a file loses nothing. */
  const addText = useCallback((added: string) => {
    setText((current) =>
      current.trim() ? `${current.trimEnd()}\n${added}` : added,
    );
  }, []);

  const clearResults = useCallback(() => {
    activeRequest.current?.abort();
    activeRequest.current = null;
    setResults([]);
    setError(null);
    setLoading(false);
  }, []);

  const submit = useCallback(async () => {
    if (ids.length === 0 || overLimit) return;

    // The last results stay up until the new ones replace them.
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;
    setError(null);
    setLoading(true);

    try {
      const answer = await requestLookup(ids, request.signal);
      if (request.signal.aborted) return;
      // The machines never leave the browser, so they are added here.
      setResults(
        flaggedFirst(
          answer.results.map((result) => {
            const names = machines.get(result.id);
            return names ? { ...result, machines: names } : result;
          }),
        ),
      );
      setUncheckedLists(answer.uncheckedLists);
    } catch (cause) {
      if (request.signal.aborted) return;
      console.error('Extension lookup failed:', cause);
      // Results of an earlier lookup would read as the answer to this one.
      setResults([]);
      setError(
        cause instanceof RateLimitError
          ? 'Too many lookups in a short time. Wait a minute, then try again.'
          : 'Could not look up these extensions. Try again.',
      );
    } finally {
      if (!request.signal.aborted) setLoading(false);
    }
  }, [ids, machines, overLimit]);

  return {
    text,
    setText,
    ids,
    machineCount,
    overLimit,
    results,
    uncheckedLists,
    loading,
    error,
    submit,
    addText,
    clearResults,
  };
}
