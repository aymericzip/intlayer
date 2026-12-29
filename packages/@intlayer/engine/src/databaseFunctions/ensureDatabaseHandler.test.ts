import { describe, expect, it } from 'bun:test';
import type { IntlayerConfig } from '@intlayer/types/config';
import { isDatabaseServedByLive } from './ensureDatabaseHandler';

const getConfiguration = (enabled: boolean, exposeFunctions?: boolean) =>
  ({
    liveContent: { enabled },
    database: { exposeFunctions },
  }) as Pick<IntlayerConfig, 'database' | 'liveContent'>;

describe('isDatabaseServedByLive', () => {
  it('needs both options, off by default', () => {
    expect(isDatabaseServedByLive(getConfiguration(true))).toBe(false);
    expect(isDatabaseServedByLive(getConfiguration(false, true))).toBe(false);
    expect(isDatabaseServedByLive(getConfiguration(true, true))).toBe(true);
  });
});
