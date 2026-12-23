import { MAX_EXTENSION_IDS, parseExtensionIds } from '@/lib/extensions/ids';
import type { ExtensionResult, LookupResponse } from '@/types/extension';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

class RateLimitError extends Error {}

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
  if (response.status === 429) throw new RateLimitError('Rate limited');
  if (!response.ok) {
    throw new Error(`Lookup failed with status ${response.status}`);
  }
  const { results }: LookupResponse = await response.json();
  return results;
}

/** The ID input, and the state of the lookup it is submitted to. */
export function useExtensionLookup() {
  const [text, setText] = useState('');
  const [results, setResults] = useState<ExtensionResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeRequest = useRef<AbortController | null>(null);

  const ids = useMemo(() => parseExtensionIds(text), [text]);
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

    clearResults();
    const request = new AbortController();
    activeRequest.current = request;
    setLoading(true);

    try {
      const found = await requestLookup(ids, request.signal);
      if (!request.signal.aborted) setResults(found);
    } catch (cause) {
      if (request.signal.aborted) return;
      console.error('Extension lookup failed:', cause);
      setError(
        cause instanceof RateLimitError
          ? 'Too many lookups in a short time. Wait a minute, then try again.'
          : 'Could not look up these extensions. Try again.',
      );
    } finally {
      if (!request.signal.aborted) setLoading(false);
    }
  }, [ids, overLimit, clearResults]);

  return {
    text,
    setText,
    ids,
    overLimit,
    results,
    loading,
    error,
    submit,
    addText,
    clearResults,
  };
}
