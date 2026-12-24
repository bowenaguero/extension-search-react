export type StoreName = 'Chrome' | 'Edge' | 'Firefox';

/** What a store says about an extension. A store may leave any of it out. */
export interface ExtensionDetails {
  developer?: string;
  users?: number;
  version?: string;
  /** When the listing was last updated, as YYYY-MM-DD. */
  updated?: string;
  /** API permissions the extension has once installed, as in its manifest. */
  permissions?: string[];
  /** Match patterns of the sites it can read and change. */
  siteAccess?: string[];
  /** Permissions and sites it can ask for later. */
  optionalAccess?: string[];
}

/** One source's report that an extension is, or may be, harmful. */
export interface ThreatFlag {
  source: string;
  /** `caution` is for reports that do not call the extension malicious. */
  level: 'malicious' | 'caution';
  reason: string;
  /** When it was reported, as YYYY-MM-DD. */
  date?: string;
  /** The report, if the source links to one. */
  url?: string;
}

interface Flagged {
  id: string;
  /** Left out if no source reports the extension. */
  flags?: ThreatFlag[];
}

export interface FoundExtension extends Flagged, ExtensionDetails {
  status: 'found';
  title: string;
  store: StoreName;
  /** The extension's own listing page. */
  url: string;
}

/** Every store answered, and none of them lists the ID. */
export interface NotFoundExtension extends Flagged {
  status: 'not_found';
  /** The name a threat list knows it by. */
  knownAs?: string;
}

/** No store lists the ID, but at least one of them could not be checked. */
export interface FailedExtension extends Flagged {
  status: 'error';
  knownAs?: string;
}

export type ExtensionResult =
  FoundExtension | NotFoundExtension | FailedExtension;

export interface LookupResponse {
  results: ExtensionResult[];
  /** Threat lists that could not be loaded, so no flag proves nothing. */
  uncheckedLists: string[];
}

/** A result, with the machines the pasted text has the extension on. */
export type ReportEntry = ExtensionResult & { machines?: string[] };
