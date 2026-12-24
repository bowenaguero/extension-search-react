import { writeResponse } from './response';
import { describe, expect, it } from 'vitest';

const ID = 'abcdefghijklmnopabcdefghijklmnop';
const FIREFOX = 'uBlock0@raymondhill.net';
const GUID = '{446900e4-71c2-419f-a6a7-df9c091e268b}';

describe('writeResponse', () => {
  it('writes each policy for its own browser only', () => {
    expect(JSON.parse(writeResponse('chromium', [ID, FIREFOX]))).toEqual({
      ExtensionInstallBlocklist: [ID],
    });
    expect(JSON.parse(writeResponse('firefox', [ID, FIREFOX]))).toEqual({
      policies: {
        ExtensionSettings: { [FIREFOX]: { installation_mode: 'blocked' } },
      },
    });
  });

  it.each(['splunk', 'defender'] as const)(
    'searches %s for every ID, with a pattern that matches them',
    (format) => {
      const query = writeResponse(format, [ID, FIREFOX, GUID]);
      expect(query).toContain(`"${ID}"`);
      expect(query).toContain(`"${GUID.slice(1, -1)}"`);

      const pattern = /\((?:\?<extension_id>)?(abcdef[^)]*)\)/.exec(query)![1];
      const regex = new RegExp(`^(?:${pattern})$`);
      for (const id of [ID, FIREFOX, GUID]) expect(id).toMatch(regex);
      expect('uBlock0@raymondhillxnet').not.toMatch(regex);
    },
  );
});
