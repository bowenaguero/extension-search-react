export type StoreName = 'Chrome' | 'Edge';

export interface FoundExtension {
  id: string;
  status: 'found';
  title: string;
  store: StoreName;
  /** The extension's own listing page. */
  url: string;
}

/** Every store answered, and none of them lists the ID. */
export interface NotFoundExtension {
  id: string;
  status: 'not_found';
}

/** No store lists the ID, but at least one of them could not be checked. */
export interface FailedExtension {
  id: string;
  status: 'error';
}

export type ExtensionResult =
  FoundExtension | NotFoundExtension | FailedExtension;

export interface LookupResponse {
  results: ExtensionResult[];
}
