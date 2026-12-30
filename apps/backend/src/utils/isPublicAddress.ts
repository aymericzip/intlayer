import net from 'node:net';

/** Address ranges that are not publicly routable. */
const NON_PUBLIC_RANGES: [
  network: string,
  prefix: number,
  type: 'ipv4' | 'ipv6',
][] = [
  ['0.0.0.0', 8, 'ipv4'], // "this" network
  ['10.0.0.0', 8, 'ipv4'], // private
  ['100.64.0.0', 10, 'ipv4'], // CGNAT
  ['127.0.0.0', 8, 'ipv4'], // loopback
  ['169.254.0.0', 16, 'ipv4'], // link-local / cloud metadata
  ['172.16.0.0', 12, 'ipv4'], // private
  ['192.0.0.0', 24, 'ipv4'], // IETF protocol assignments
  ['192.0.2.0', 24, 'ipv4'], // documentation
  ['192.168.0.0', 16, 'ipv4'], // private
  ['198.18.0.0', 15, 'ipv4'], // benchmarking
  ['198.51.100.0', 24, 'ipv4'], // documentation
  ['203.0.113.0', 24, 'ipv4'], // documentation
  ['224.0.0.0', 3, 'ipv4'], // multicast & reserved, up to 255.255.255.255
  ['::', 96, 'ipv6'], // unspecified, loopback, IPv4-compatible (`::7f00:1`)
  ['64:ff9b::', 96, 'ipv6'], // NAT64, embeds an IPv4 address
  ['64:ff9b:1::', 48, 'ipv6'], // local NAT64
  ['100::', 64, 'ipv6'], // discard
  ['2001:db8::', 32, 'ipv6'], // documentation
  ['fc00::', 7, 'ipv6'], // unique local
  ['fe80::', 10, 'ipv6'], // link-local
  ['ff00::', 8, 'ipv6'], // multicast
];

/**
 * Non-public ranges. `BlockList` also matches IPv4-mapped IPv6 addresses in
 * either form (`::ffff:127.0.0.1`, `::ffff:7f00:1`) against the IPv4 ranges.
 */
const nonPublicAddresses = new net.BlockList();
for (const [network, prefix, type] of NON_PUBLIC_RANGES) {
  nonPublicAddresses.addSubnet(network, prefix, type);
}

/**
 * Whether an IP address is private, loopback, link-local, unspecified or
 * otherwise not publicly routable. Covers IPv4 and IPv6.
 */
export const isPrivateOrReservedIp = (ip: string): boolean => {
  if (net.isIPv4(ip)) return nonPublicAddresses.check(ip, 'ipv4');
  if (net.isIPv6(ip)) return nonPublicAddresses.check(ip, 'ipv6');

  // Unknown format — treat as unsafe
  return true;
};
