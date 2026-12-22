import { describe, expect, it, vi } from 'bun:test';

// The test DOM defines `window`, where the server context of
// `react-intlayer/server` refuses to load: only the module graph is under test.
vi.mock('react-intlayer/server', () => ({
  getServerContext: () => undefined,
  IntlayerServer: {},
  useIntl: () => ({}),
}));

import packageJson from '../../../package.json';
import * as clientFormat from '../../client/format/index';
import { useIntl as serverUseIntl } from '../useIntl';
import * as serverFormat from './index';

type ConditionalExport = {
  'react-server'?: { types: string; require: string; import: string };
  types: string;
  require: string;
  import: string;
};

const formatExport = packageJson.exports['./format'] as ConditionalExport;

describe('next-intlayer/format', () => {
  it('resolves to the server hooks in the RSC layer', () => {
    expect(formatExport['react-server']).toEqual({
      types: './dist/types/server/format/index.d.ts',
      require: './dist/cjs/server/format/index.cjs',
      import: './dist/esm/server/format/index.mjs',
    });
    expect(formatExport.import).toBe('./dist/esm/client/format/index.mjs');
  });

  it('exposes every client formatting hook on the server', () => {
    expect(Object.keys(serverFormat).sort()).toEqual(
      Object.keys(clientFormat).sort()
    );
  });

  it('exports the server useIntl, not the client one', () => {
    expect(serverFormat.useIntl).toBe(serverUseIntl);
    expect(serverFormat.useIntl).not.toBe(clientFormat.useIntl);
  });
});
