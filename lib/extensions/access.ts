import { sortAccess } from './manifest';
import type { ExtensionDetails } from '@/types/extension';

export interface AccessStatement {
  text: string;
  /** Enough on its own to steal data or take over a session. */
  sensitive: boolean;
}

/** What each permission lets an extension do. The most worrying come first. */
const CAPABILITIES: [
  permissions: string[],
  text: string,
  sensitive: boolean,
][] = [
  [['debugger'], 'Control tabs like a debugger', true],
  [['nativeMessaging'], 'Talk to programs on the computer', true],
  [['cookies'], 'Read cookies for the sites it can access', true],
  [['proxy'], 'Route traffic through a proxy', true],
  [['webRequest', 'webRequestBlocking'], 'Watch network requests', true],
  [['history'], 'Read browsing history', true],
  [['management'], 'Manage other extensions', true],
  [
    ['desktopCapture', 'tabCapture', 'pageCapture'],
    'Capture the screen or pages',
    true,
  ],
  [['clipboardRead'], 'Read the clipboard', true],
  [
    ['declarativeNetRequest', 'declarativeNetRequestWithHostAccess'],
    'Block or redirect requests',
    false,
  ],
  [['tabs', 'webNavigation'], 'See the pages you open', false],
  [['scripting', 'userScripts'], 'Run scripts in pages', false],
  [['downloads'], 'Manage downloads', false],
  [['bookmarks'], 'Read and change bookmarks', false],
  [['identity', 'identity.email'], 'Ask who is signed in', false],
  [['geolocation'], 'Read the location', false],
  [['privacy', 'contentSettings'], 'Change privacy settings', false],
  [['browsingData'], 'Clear browsing data', false],
];

const SITES_NAMED = 3;

/** The host of a match pattern, as people write it. */
const siteName = (pattern: string) =>
  /^[^:]+:\/\/(?:\*\.)?([^/]*)/.exec(pattern)?.[1] || pattern;

function describeSites(patterns: string[]): string {
  if (patterns.includes('<all_urls>')) return 'Read and change every site';
  const sites = [...new Set(patterns.map(siteName))];
  const named = sites.slice(0, SITES_NAMED).join(', ');
  const others = sites.length - SITES_NAMED;
  return others > 0
    ? `Read and change ${named} and ${others} more ${others === 1 ? 'site' : 'sites'}`
    : `Read and change ${named}`;
}

/**
 * Says in plain words what an extension can access, the most sensitive first.
 * Null if the store did not say, which is not the same as no access.
 */
export function describeAccess({
  permissions,
  siteAccess,
}: ExtensionDetails): AccessStatement[] | null {
  if (!permissions || !siteAccess) return null;

  const statements = CAPABILITIES.filter(([names]) =>
    names.some((name) => permissions.includes(name)),
  ).map(([, text, sensitive]) => ({ text, sensitive }));
  if (siteAccess.length > 0) {
    statements.unshift({
      text: describeSites(siteAccess),
      sensitive: siteAccess.includes('<all_urls>'),
    });
  }
  return statements.sort((a, b) => Number(b.sensitive) - Number(a.sensitive));
}

/** What it can ask for later, leaving out what it already has. */
export function describeOptionalAccess(
  details: ExtensionDetails,
): AccessStatement[] {
  const granted = new Set(describeAccess(details)?.map(({ text }) => text));
  const optional = describeAccess(
    sortAccess(details.optionalAccess ?? [], [], []),
  );
  return (optional ?? []).filter(({ text }) => !granted.has(text));
}
