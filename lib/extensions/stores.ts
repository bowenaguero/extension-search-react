import type { StoreName } from '@/types/extension';

export interface Store {
  name: StoreName;
  listingUrl: (id: string) => string;
  /** Page title the store shows when it has no listing for an ID. */
  notFoundTitle: string;
}

/** In order of preference: an extension listed in both is reported as Edge. */
export const STORES: readonly Store[] = [
  {
    name: 'Edge',
    listingUrl: (id) =>
      `https://microsoftedge.microsoft.com/addons/detail/${id}`,
    notFoundTitle: 'Microsoft Edge Addons',
  },
  {
    name: 'Chrome',
    listingUrl: (id) => `https://chromewebstore.google.com/detail/${id}`,
    notFoundTitle: 'Chrome Web Store',
  },
];
