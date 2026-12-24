import type { IncomingHttpHeaders } from 'node:http';
import { INTLAYER_VERSION_HEADER } from '@intlayer/backend-contract/defineRoute';

/**
 * Content syntax a client reads and writes: `v10` is the `$` syntax
 * (`{ $t: … }`), `v9` the `nodeType` one (`{ nodeType: 'translation', … }`).
 */
export type ContentSyntax = 'v9' | 'v10';

/** First major version of Intlayer using the `$` content syntax. */
const DOLLAR_SYNTAX_MAJOR_VERSION = 10;

/**
 * Content syntax of the client sending a request, from its
 * `x-intlayer-version` header. A client sending no header predates v10, so it
 * reads the v9 syntax. An unreadable version is taken as current.
 *
 * @example
 * getClientContentSyntax({ 'x-intlayer-version': '9.4.2' }); // 'v9'
 * getClientContentSyntax({}); // 'v9'
 * getClientContentSyntax({ 'x-intlayer-version': '10.0.0' }); // 'v10'
 *
 * @deprecated <=v9 compatibility (v7, v8, v9). Removed once the backend stops
 * serving these clients.
 */
export const getClientContentSyntax = (
  headers: IncomingHttpHeaders
): ContentSyntax => {
  const headerValue = headers[INTLAYER_VERSION_HEADER];
  const version = Array.isArray(headerValue) ? headerValue[0] : headerValue;

  if (version === undefined || version.trim() === '') return 'v9';

  const majorVersion = Number.parseInt(version.trim().replace(/^v/, ''), 10);

  if (Number.isNaN(majorVersion)) return 'v10';

  return majorVersion < DOLLAR_SYNTAX_MAJOR_VERSION ? 'v9' : 'v10';
};
