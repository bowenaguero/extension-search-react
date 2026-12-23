import { useExtensionList } from './useExtensionList';
import type { ExtensionResult } from '@/types/extension';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const A = 'a'.repeat(32);
const B = 'b'.repeat(32);

function stubLookup() {
  const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
    const { ids } = JSON.parse(init.body as string) as { ids: string[] };
    const results: ExtensionResult[] = ids.map((id) => ({
      id,
      status: 'not_found',
    }));
    return Response.json({ results });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const requestedIds = (fetchMock: ReturnType<typeof stubLookup>) =>
  fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body as string).ids);

describe('useExtensionList', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('lists the IDs in the text at once and then looks them up', async () => {
    const fetchMock = stubLookup();
    const { result } = renderHook(() => useExtensionList());

    act(() => void result.current.add(`${A}, ${A} and ${B}`));
    expect(result.current.items).toEqual([
      { id: A, status: 'loading' },
      { id: B, status: 'loading' },
    ]);

    await waitFor(() =>
      expect(result.current.items).toEqual([
        { id: A, status: 'not_found' },
        { id: B, status: 'not_found' },
      ]),
    );
    expect(requestedIds(fetchMock)).toEqual([[A, B]]);
  });

  it('only looks up IDs that are new to the list', async () => {
    const fetchMock = stubLookup();
    const { result } = renderHook(() => useExtensionList());

    await act(async () => void result.current.add(A));
    await act(async () => void result.current.add(`${A} ${B}`));

    expect(requestedIds(fetchMock)).toEqual([[A], [B]]);
    expect(result.current.items).toHaveLength(2);
  });

  it('reports text without IDs and sends nothing', () => {
    const fetchMock = stubLookup();
    const { result } = renderHook(() => useExtensionList());

    expect(result.current.add('no IDs here')).toEqual({ found: 0, leftOut: 0 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('stops at 100 and says how many were left out', async () => {
    const fetchMock = stubLookup();
    const { result } = renderHook(() => useExtensionList());
    const ids = Array.from({ length: 104 }, (_, index) =>
      index
        .toString(16)
        .padStart(32, '0')
        .replace(/./g, (digit) =>
          String.fromCharCode(97 + Number.parseInt(digit, 16)),
        ),
    );

    let outcome;
    await act(async () => {
      outcome = result.current.add(ids.join('\n'));
    });

    expect(outcome).toEqual({ found: 104, leftOut: 4 });
    expect(requestedIds(fetchMock)[0]).toHaveLength(100);
  });

  it('marks a failed lookup, and retries only what failed', async () => {
    const fetchMock = stubLookup();
    const { result } = renderHook(() => useExtensionList());
    await act(async () => void result.current.add(A));

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    await act(async () => void result.current.add(B));
    expect(result.current.items[1]).toEqual({ id: B, status: 'error' });

    await act(async () => result.current.retry());
    expect(result.current.items[1]).toEqual({ id: B, status: 'not_found' });
    expect(requestedIds(fetchMock)).toEqual([[A], [B], [B]]);
  });

  it('ignores the answer to a lookup that was cleared', async () => {
    let answer!: (response: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>((resolve) => (answer = resolve))),
    );
    const { result } = renderHook(() => useExtensionList());

    act(() => void result.current.add(A));
    act(() => result.current.clear());
    await act(async () =>
      answer(Response.json({ results: [{ id: A, status: 'not_found' }] })),
    );

    expect(result.current.items).toEqual([]);
  });
});
