import { describeAccess, describeOptionalAccess } from './access';
import { readManifestAccess } from './manifest';
import { describe, expect, it } from 'vitest';

const describeManifest = (manifest: object) =>
  describeAccess(readManifestAccess(JSON.stringify(manifest)))?.map(
    ({ text }) => text,
  );

describe('describeAccess', () => {
  it('puts sensitive access first', () => {
    expect(
      describeManifest({
        permissions: ['bookmarks', 'cookies', 'storage'],
        host_permissions: ['https://*/*', 'http://*/*'],
      }),
    ).toEqual([
      'Read and change every site',
      'Read cookies for the sites it can access',
      'Read and change bookmarks',
    ]);
  });

  it('names a few sites, and counts the rest', () => {
    const sites = ['a', 'b', 'c', 'd'].map((name) => `*://*.${name}.com/*`);
    expect(describeManifest({ permissions: sites })).toEqual([
      'Read and change a.com, b.com, c.com and 1 more site',
    ]);
  });

  it('counts sites that only a content script reaches', () => {
    expect(
      describeManifest({ content_scripts: [{ matches: ['<all_urls>'] }] }),
    ).toEqual(['Read and change every site']);
  });

  it('tells no access from an unreadable manifest', () => {
    expect(describeManifest({})).toEqual([]);
    expect(describeAccess(readManifestAccess('// not JSON'))).toBeNull();
    expect(describeAccess(readManifestAccess(undefined))).toBeNull();
  });
});

describe('describeOptionalAccess', () => {
  it('leaves out what the extension already has', () => {
    const access = readManifestAccess(
      JSON.stringify({
        permissions: ['tabs'],
        optional_permissions: ['tabs', 'history'],
        optional_host_permissions: ['<all_urls>'],
      }),
    );
    expect(describeOptionalAccess(access).map(({ text }) => text)).toEqual([
      'Read and change every site',
      'Read browsing history',
    ]);
  });
});
