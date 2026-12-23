import { INTLAYER_VERSION_HEADER } from '@intlayer/backend-contract/defineRoute';
// Named import: the build keeps only `version` of the package.json
import { version } from '../package.json';

/** Version of `@intlayer/api`, released with every Intlayer package. */
export const INTLAYER_VERSION: string = version;

/**
 * Headers announcing the Intlayer version of the client, sent on every
 * backend request: the backend serves the content syntax of that version.
 */
export const intlayerVersionHeaders: Readonly<Record<string, string>> = {
  [INTLAYER_VERSION_HEADER]: INTLAYER_VERSION,
};

export { INTLAYER_VERSION_HEADER };
