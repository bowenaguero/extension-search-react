import { isFirefoxId } from './ids';

export type ResponseFormat = 'chromium' | 'firefox' | 'splunk' | 'defender';

const HUNT_DAYS = 30;

const json = (value: unknown) => JSON.stringify(value, null, 2);

/**
 * One pattern that captures any of the IDs. They are checked before they get
 * here, so only the characters an ID can have need escaping.
 */
const anyOf = (ids: string[]) =>
  `(${ids.map((id) => id.replace(/[.{}]/g, '\\$&')).join('|')})`;

/** Braces are not part of a word to either search engine. */
const searchTerms = (ids: string[]) =>
  ids.map((id) => `"${id.replace(/[{}]/g, '')}"`);

const WRITERS: Record<ResponseFormat, (ids: string[]) => string> = {
  chromium: (ids) =>
    json({ ExtensionInstallBlocklist: ids.filter((id) => !isFirefoxId(id)) }),

  firefox: (ids) =>
    json({
      policies: {
        ExtensionSettings: Object.fromEntries(
          ids
            .filter(isFirefoxId)
            .map((id) => [id, { installation_mode: 'blocked' }]),
        ),
      },
    }),

  splunk: (ids) =>
    [
      `index=* earliest=-${HUNT_DAYS}d (${searchTerms(ids).join(' OR ')})`,
      `| rex max_match=0 "(?<extension_id>${anyOf(ids).slice(1, -1)})"`,
      '| mvexpand extension_id',
      '| stats earliest(_time) AS first_seen latest(_time) AS last_seen count BY host extension_id',
      '| convert ctime(first_seen) ctime(last_seen)',
    ].join('\n'),

  defender: (ids) =>
    [
      'DeviceFileEvents',
      `| where Timestamp > ago(${HUNT_DAYS}d)`,
      `| where FolderPath has_any (${searchTerms(ids).join(', ')})`,
      `| extend ExtensionId = extract(@"${anyOf(ids)}", 1, FolderPath)`,
      '| summarize FirstSeen = min(Timestamp), LastSeen = max(Timestamp) by DeviceName, ExtensionId',
      '| order by LastSeen desc',
    ].join('\n'),
};

/** Writes a blocklist policy or a hunting query for the IDs. */
export function writeResponse(format: ResponseFormat, ids: string[]): string {
  return WRITERS[format](ids);
}
