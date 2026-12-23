/** Private IPv4 ranges, plus the loopback one. */
const LOCAL_IPV4_PATTERN =
  /^(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))(?:\.\d+)+$/;

/** Whether a URL is only reachable from this computer or its network. */
export const isLocalUrl = (url: string): boolean => {
  const hostname = URL.parse(url)?.hostname;
  if (!hostname) return false;

  return (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname === '[::1]' ||
    hostname === '0.0.0.0' ||
    LOCAL_IPV4_PATTERN.test(hostname)
  );
};
