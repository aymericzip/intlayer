import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import { isRemoteDictionariesEnabled } from './isRemoteDictionariesEnabled';

const credentials = { clientId: 'client-id', clientSecret: 'client-secret' };

const createConfiguration = (
  auth: IntlayerConfig['auth'],
  enabled?: boolean
): Pick<IntlayerConfig, 'auth' | 'studio'> =>
  ({ auth, studio: { enabled } }) as Pick<IntlayerConfig, 'auth' | 'studio'>;

describe('isRemoteDictionariesEnabled', () => {
  it('loads the CMS dictionaries when both credentials are set', () => {
    expect(isRemoteDictionariesEnabled(createConfiguration(credentials))).toBe(
      true
    );
    expect(
      isRemoteDictionariesEnabled(createConfiguration(credentials, true))
    ).toBe(true);
  });

  it('skips them when studio.enabled is false', () => {
    expect(
      isRemoteDictionariesEnabled(createConfiguration(credentials, false))
    ).toBe(false);
  });

  it('skips them without both credentials', () => {
    expect(
      isRemoteDictionariesEnabled(createConfiguration({ clientId: 'id' }))
    ).toBe(false);
    expect(isRemoteDictionariesEnabled(createConfiguration({}))).toBe(false);
  });
});
