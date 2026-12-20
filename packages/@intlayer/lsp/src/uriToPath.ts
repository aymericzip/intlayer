import { fileURLToPath, type FileUrlToPathOptions } from 'node:url';
import { normalizePath } from '@intlayer/config/utils';

/**
 * Convert an LSP document URI into a forward-slash filesystem path.
 *
 * `URL.pathname` yields `/C:/...` for Windows drive-letter URIs, which Node
 * resolves as `\C:\...` on the current drive. `fileURLToPath` handles drive
 * letters and UNC shares; non-`file:` URIs (e.g. `untitled:`) fall back to
 * their decoded pathname instead of throwing.
 *
 * @param uri - Document URI sent by the client
 * @param options - Forwarded to `fileURLToPath` (`windows` defaults to the host platform)
 */
export const uriToPath = (
  uri: string,
  options?: FileUrlToPathOptions
): string => {
  const url = new URL(uri);

  if (url.protocol !== 'file:') return decodeURIComponent(url.pathname);

  return normalizePath(fileURLToPath(url, options));
};
