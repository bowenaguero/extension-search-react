import { MAX_PAGE_BYTES, readStorePage } from './store-page';
import { describe, expect, it, vi } from 'vitest';

const readPageTitle = async (response: Response) =>
  (await readStorePage(response)).title;

describe('readStorePage', () => {
  it('reads the first title and decodes its entities', async () => {
    const html = '<title>Tom &amp; Jerry</title><svg><title>Icon</title></svg>';
    expect(await readPageTitle(new Response(html))).toBe('Tom & Jerry');
  });

  it('returns nothing for a page without a title', async () => {
    expect(await readPageTitle(new Response('<html></html>'))).toBe('');
  });

  it('joins a title split inside a character', async () => {
    const bytes = new TextEncoder().encode('<title>Café</title>');
    const cut = bytes.indexOf(0xc3) + 1;
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.slice(0, cut));
        controller.enqueue(bytes.slice(cut));
        controller.close();
      },
    });
    expect(await readPageTitle(new Response(body))).toBe('Café');
  });

  /** A page that never ends. */
  const endless = (start: string, cancel = vi.fn()) => {
    let first = true;
    return new Response(
      new ReadableStream({
        pull(controller) {
          const text = first ? start : ' '.repeat(100_000);
          first = false;
          controller.enqueue(new TextEncoder().encode(text));
        },
        cancel,
      }),
    );
  };

  it('returns what follows the title when it is wanted', async () => {
    const html = '<title>Name</title><script>data</script>';
    const wanted = await readStorePage(new Response(html), () => true);
    expect(wanted.rest).toContain('<script>data</script>');
    const unwanted = await readStorePage(new Response(html), () => false);
    expect(unwanted.rest).toBe('');
  });

  it('stops downloading after the title', async () => {
    const cancel = vi.fn();
    const page = endless('<title>Name</title>', cancel);
    expect(await readPageTitle(page)).toBe('Name');
    expect(cancel).toHaveBeenCalledOnce();
  });

  it(`gives up after ${MAX_PAGE_BYTES} bytes`, async () => {
    const cancel = vi.fn();
    await expect(readPageTitle(endless('<html>', cancel))).rejects.toThrow(
      'too large',
    );
    expect(cancel).toHaveBeenCalledOnce();
  });
});
