import { Parser } from 'htmlparser2';

/** Store pages are under 1 MB, with the title at about 600 KB. */
export const MAX_PAGE_BYTES = 2_000_000;

/**
 * The page's title, or an empty string if it has none. Stops downloading at
 * the end of the title, and throws if the page is unreasonably large.
 */
export async function readPageTitle(response: Response): Promise<string> {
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
  if (!reader) return '';
  const decoder = new TextDecoder();
  let bytes = 0;
  try {
    while (!done) {
      const chunk = await reader.read();
      if (chunk.done) {
        parser.end(decoder.decode());
        break;
      }
      bytes += chunk.value.byteLength;
      if (bytes > MAX_PAGE_BYTES) throw new Error('The page is too large');
      parser.write(decoder.decode(chunk.value, { stream: true }));
    }
  } finally {
    // Closes the connection. The answer is already known, or lost.
    await reader.cancel().catch(() => {});
  }
  return title.trim();
}
