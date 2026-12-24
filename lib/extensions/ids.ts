export const MAX_EXTENSION_IDS = 100;

/**
 * Chrome and Edge IDs are 32 characters from a to p: a SHA-256 prefix with
 * each hex digit mapped onto that alphabet.
 */
const CHROMIUM_ID = '[a-p]{32}';

/** Firefox IDs are a GUID in braces, or look like an email address. */
const FIREFOX_ID =
  '(?:\\{[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}\\}|(?<![\\w.-])[\\w.-]{0,64}@[\\w.-]{1,64})';

const WHOLE_CHROMIUM_ID = new RegExp(`^${CHROMIUM_ID}$`);
const WHOLE_FIREFOX_ID = new RegExp(`^${FIREFOX_ID}$`);

/**
 * Where a Firefox ID can be told from the email addresses and GUIDs that logs
 * are full of. Anything found is sent to the server, so do not loosen these to
 * match an address in running text.
 */
const FIREFOX_ID_CONTEXTS = [
  // On a line of its own.
  `^[ \\t]*["']?(${FIREFOX_ID})["']?,?[ \\t]*\\r?$`,
  // about:support
  `^[ \\t]*(?:Extension )?ID:[ \\t]*(${FIREFOX_ID})[ \\t]*\\r?$`,
  // A file in a profile's extensions folder.
  `(${FIREFOX_ID})\\.xpi(?![\\w.-])`,
  // A profile's extensions.json.
  `"id"\\s*:\\s*"(${FIREFOX_ID})"\\s*,\\s*"syncGUID"`,
  // osquery's firefox_addons, and exports with a telling name.
  `"(?:extension_?id|addon_?id|identifier)"\\s*:\\s*"(${FIREFOX_ID})"`,
  // policies.json
  `"(${FIREFOX_ID})"\\s*:\\s*\\{\\s*"(?:installation_mode|install_url|blocked_install_message)"`,
].map((pattern) => new RegExp(pattern, 'dgim'));

export interface IdMatch {
  id: string;
  from: number;
  to: number;
}

export function isChromiumId(value: unknown): value is string {
  return typeof value === 'string' && WHOLE_CHROMIUM_ID.test(value);
}

export function isFirefoxId(value: unknown): value is string {
  return typeof value === 'string' && WHOLE_FIREFOX_ID.test(value);
}

export function isExtensionId(value: unknown): value is string {
  return isChromiumId(value) || isFirefoxId(value);
}

/** Finds Chrome and Edge IDs anywhere in the text. */
export function matchChromiumIds(text: string): IdMatch[] {
  return Array.from(text.matchAll(new RegExp(CHROMIUM_ID, 'g')), (match) => ({
    id: match[0],
    from: match.index,
    to: match.index + match[0].length,
  }));
}

/** Finds Firefox IDs where the text around them says that is what they are. */
export function matchFirefoxIds(text: string): IdMatch[] {
  if (!/[@{]/.test(text)) return [];
  return FIREFOX_ID_CONTEXTS.flatMap((context) =>
    Array.from(text.matchAll(context), (match) => {
      const [from, to] = match.indices![1];
      return { id: match[1], from, to };
    }),
  );
}
