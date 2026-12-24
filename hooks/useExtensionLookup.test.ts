import { useExtensionLookup } from './useExtensionLookup';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const ID = 'abcdefghijklmnopabcdefghijklmnop';
const RESULTS = [{ id: ID, status: 'not_found' }];

function setup(text: string) {
  const hook = renderHook(() => useExtensionLookup());
  act(() => hook.result.current.setText(text));
  return hook;
}

describe('useExtensionLookup', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('submits the IDs in the text and exposes the results', async () => {
    const fetchMock = vi.fn<
      (url: string, init: RequestInit) => Promise<Response>
    >(async () => Response.json({ results: RESULTS, uncheckedLists: [] }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = setup(`${ID}, ${ID}`);

    expect(result.current.ids).toEqual([ID]);
    await act(() => result.current.submit());

    expect(JSON.parse(fetchMock.mock.calls[0][1].body as string)).toEqual({
      ids: [ID],
    });
    expect(result.current).toMatchObject({
      results: RESULTS,
      loading: false,
      error: null,
    });
  });

  it('adds text after what is already there', () => {
    const { result } = setup(`${ID}\n`);
    act(() => result.current.addText('more'));
    expect(result.current.text).toBe(`${ID}\nmore`);
  });

  it('adds the machines without sending them', async () => {
    const fetchMock = vi.fn<
      (url: string, init: RequestInit) => Promise<Response>
    >(async () => Response.json({ results: RESULTS, uncheckedLists: ['X'] }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = setup(`Hostname,ID\nWS-1,${ID}`);

    await act(() => result.current.submit());
    expect(fetchMock.mock.calls[0][1].body).not.toContain('WS-1');
    expect(result.current.results).toEqual([
      { ...RESULTS[0], machines: ['WS-1'] },
    ]);
    expect(result.current.uncheckedLists).toEqual(['X']);
  });

  it('does nothing without IDs', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { result } = setup('no IDs here');

    await act(() => result.current.submit());
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports a failed request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 500 })),
    );
    const { result } = setup(ID);

    await act(() => result.current.submit());
    expect(result.current.error).toEqual(expect.any(String));
    expect(result.current.loading).toBe(false);
  });

  it('keeps the last results until the next lookup answers', async () => {
    let answer!: (response: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi
        .fn(() => new Promise<Response>((resolve) => (answer = resolve)))
        .mockResolvedValueOnce(
          Response.json({ results: RESULTS, uncheckedLists: [] }),
        ),
    );
    const { result } = setup(ID);
    await act(() => result.current.submit());

    act(() => void result.current.submit());
    expect(result.current).toMatchObject({ results: RESULTS, loading: true });

    await act(async () => answer(new Response(null, { status: 500 })));
    expect(result.current).toMatchObject({ results: [], loading: false });
    expect(result.current.error).toEqual(expect.any(String));
  });

  it('says to wait when there were too many lookups', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 429 })),
    );
    const { result } = setup(ID);

    await act(() => result.current.submit());
    expect(result.current.error).toMatch(/wait a minute/i);
  });

  it('ignores the answer to a lookup that was cleared', async () => {
    let answer!: (response: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>((resolve) => (answer = resolve))),
    );
    const { result } = setup(ID);

    act(() => void result.current.submit());
    await waitFor(() => expect(result.current.loading).toBe(true));
    act(() => result.current.clearResults());
    await act(async () =>
      answer(Response.json({ results: RESULTS, uncheckedLists: [] })),
    );

    expect(result.current).toMatchObject({ results: [], loading: false });
  });
});
