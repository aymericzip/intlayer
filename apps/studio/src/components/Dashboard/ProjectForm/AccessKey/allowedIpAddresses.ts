import {
  ipRangeSchema,
  MAX_ALLOWED_IP_ADDRESSES,
} from '@intlayer/backend-contract/project';

/**
 * Reads the addresses and CIDR ranges typed by the user, without duplicates.
 *
 * @param value - Text separated by lines, spaces, commas or semicolons.
 */
export const parseIpRanges = (value = ''): string[] => [
  ...new Set(value.split(/[\s,;]+/).filter(Boolean)),
];

/** Whether the API accepts these addresses and ranges. */
export const areIpRangesValid = (ipRanges: string[]): boolean =>
  ipRanges.length <= MAX_ALLOWED_IP_ADDRESSES &&
  ipRanges.every((ipRange) => ipRangeSchema.safeParse(ipRange).success);
