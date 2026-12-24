import { Parser } from 'htmlparser2';

/** Store pages are under 1 MB, with the title at about 550 KB. */
export const MAX_PAGE_BYTES = 2_000_000;

export interface StorePage {
  /** Empty if the page has none. */
  title: string;
  /** The page from around the end of the title, or empty if not wanted. */
  rest: string;
}

/**
 * Reads the page's title, and what follows it if `wantsRest` says so. Stops
 * downloading when it has enough, and throws if the page is unreasonably
 * large.
 */
export async function readStorePage(
  response: Response,
  wantsRest: (title: string) => boolean = () => false,
): Promise<StorePage> {
  let title = '';
  let inTitle = false;
  let done = false;
  const parser = new Parser({
    onopentagname(name) {
      inTitle = !done && name === 'title';
    },
    ontext(text) {
      if (inTitle) title += text;
    },
    onclosetag(name) {
      // Only the first: inline SVG icons have <title> elements too.
      if (name === 'title') {
        inTitle = false;
        done = true;
      }
    },
  });

  const reader = response.body?.getReader();
  if (!reader) return { title: '', rest: '' };
  const decoder = new TextDecoder();
  let bytes = 0;
  let rest = '';
  try {
    while (true) {
      const chunk = await reader.read();
      const text = chunk.done
        ? decoder.decode()
        : decoder.decode(chunk.value, { stream: true });
      bytes += chunk.value?.byteLength ?? 0;
      if (bytes > MAX_PAGE_BYTES) throw new Error('The page is too large');

      if (!done) {
        parser.write(text);
        if (chunk.done) parser.end();
      }
      if (done) {
        if (!wantsRest(title.trim())) break;
        rest += text;
      }
      if (chunk.done) break;
    }
  } finally {
    // Closes the connection. The answer is already known, or lost.
    await reader.cancel().catch(() => {});
  }
  return { title: title.trim(), rest };
}
