import type { StoreName } from '@/types/extension';

export interface Store {
  name: StoreName;
  listingUrl: (id: string) => string;
  /**
   * Ends every listing's page title, as in "Name - Chrome Web Store". Alone, it
   * is the title of the page shown for an ID the store does not list.
   */
  pageTitle: string;
}

/** In order of preference: an extension listed in both is reported as Edge. */
export const STORES: readonly Store[] = [
  {
    name: 'Edge',
    listingUrl: (id) =>
      `https://microsoftedge.microsoft.com/addons/detail/${id}`,
    pageTitle: 'Microsoft Edge Add-ons',
  },
  {
    name: 'Chrome',
    listingUrl: (id) => `https://chromewebstore.google.com/detail/${id}`,
    pageTitle: 'Chrome Web Store',
  },
];
