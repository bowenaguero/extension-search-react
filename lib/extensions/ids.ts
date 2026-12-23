export const MAX_EXTENSION_IDS = 100;

/**
 * Chrome and Edge IDs are 32 characters from a to p: a SHA-256 prefix with
 * each hex digit mapped onto that alphabet.
 */
const EXTENSION_ID_PATTERN = '[a-p]{32}';

/** Global, so give it to `match` or a matcher that resets `lastIndex`. */
export const EXTENSION_ID_REGEX = new RegExp(EXTENSION_ID_PATTERN, 'g');

const WHOLE_EXTENSION_ID_REGEX = new RegExp(`^${EXTENSION_ID_PATTERN}$`);

/** Finds the unique extension IDs in free text, in order of appearance. */
export function parseExtensionIds(text: string): string[] {
  return [...new Set(text.match(EXTENSION_ID_REGEX))];
}

export function isExtensionId(value: unknown): value is string {
  return typeof value === 'string' && WHOLE_EXTENSION_ID_REGEX.test(value);
}
