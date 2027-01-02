import { describe, expect, it } from 'bun:test';
import { findAccessKeys } from './findAccessKeys';

const KEY = '0123456789abcdef'.repeat(2);

describe('findAccessKeys', () => {
  it.each([
    ['minified', `n={clientId:\`${KEY}\`,applicationURL:\`\`}`],
    ['JSON', `{"clientId": "${KEY}"}`],
    ['escaped JSON', `{\\"clientId\\":\\"${KEY}\\"}`],
  ])('reads a %s configuration', (_name, script) => {
    expect(findAccessKeys({ scripts: [script, script], html: '' })).toEqual([
      KEY,
    ]);
  });

  it('ignores the ids of other services', () => {
    const script = `{clientId:"123-abc.apps.googleusercontent.com",oldClientId:"${KEY}"}`;

    expect(findAccessKeys({ scripts: [script], html: '' })).toEqual([]);
  });
});
