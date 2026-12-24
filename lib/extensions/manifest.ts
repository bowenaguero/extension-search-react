import type { ExtensionDetails } from '@/types/extension';

type Access = Pick<
  ExtensionDetails,
  'permissions' | 'siteAccess' | 'optionalAccess'
>;

const ALL_URLS = '<all_urls>';

const isSitePattern = (value: string) =>
  value === ALL_URLS || value.includes('://');

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];

/** Patterns that cover every website, alone or with their http twin. */
const EVERY_SITE = new Set([
  ALL_URLS,
  '*://*/*',
  'https://*/*',
  'https://*/',
  '*://*/',
]);

const unique = (values: string[]) => [...new Set(values)];

/**
 * Sorts permissions into APIs and sites, which older manifests mix. Access to
 * every site is given as `<all_urls>` alone: the rest would add nothing.
 */
export function sortAccess(
  required: string[],
  sites: string[],
  optional: string[],
): Access {
  const siteAccess = unique([...required.filter(isSitePattern), ...sites]);
  return {
    permissions: unique(required.filter((value) => !isSitePattern(value))),
    siteAccess: siteAccess.some((site) => EVERY_SITE.has(site))
      ? [ALL_URLS]
      : siteAccess,
    optionalAccess: unique(optional),
  };
}

/** Reads what an extension can access, or nothing if it cannot be read. */
export function readManifestAccess(manifest: unknown): Access {
  if (typeof manifest !== 'string') return {};
  let parsed: Record<string, unknown> | null;
  try {
    parsed = JSON.parse(manifest.replace(/^\uFEFF/, ''));
  } catch {
    return {};
  }
  if (!parsed || typeof parsed !== 'object') return {};

  const contentScripts = Array.isArray(parsed.content_scripts)
    ? parsed.content_scripts
    : [];
  return sortAccess(
    strings(parsed.permissions),
    [
      ...strings(parsed.host_permissions),
      ...contentScripts.flatMap((script) => strings(script?.matches)),
    ],
    [
      ...strings(parsed.optional_permissions),
      ...strings(parsed.optional_host_permissions),
    ],
  );
}
