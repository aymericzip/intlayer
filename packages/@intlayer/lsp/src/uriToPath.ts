/**
 * Convert an LSP document URI into a filesystem path.
 *
 * `URL.pathname` yields `/C:/...` for Windows drive-letter URIs, which Node
 * resolves as `\C:\...` on the current drive. Strip that leading slash so
 * configuration lookup and dictionary reads use the real path.
 */
export const uriToPath = (uri: string): string => {
  const decodedPath = decodeURIComponent(new URL(uri).pathname);

  return /^\/[A-Za-z]:\//.test(decodedPath)
    ? decodedPath.slice(1)
    : decodedPath;
};
