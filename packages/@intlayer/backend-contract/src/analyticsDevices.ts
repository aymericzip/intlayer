import { z } from 'zod/mini';

/**
 * What the reports tell of the device of a visitor, in the order they are
 * shown. `screenSize` needs `analytics.deviceSignature`.
 */
export const DEVICE_TRAITS = [
  'deviceType',
  'operatingSystem',
  'browser',
  'screenSize',
] as const;

export const DEVICE_TYPES = ['desktop', 'mobile', 'tablet', 'tv'] as const;

export const deviceTraitSchema = z.enum(DEVICE_TRAITS);

export type DeviceTrait = (typeof DEVICE_TRAITS)[number];
export type DeviceType = (typeof DEVICE_TYPES)[number];

/** Device of a visitor. A trait that is not recognized is left out. */
export type VisitorDevice = {
  deviceType?: DeviceType;
  /** Name without its version, such as `macOS`. */
  operatingSystem?: string;
  /** Name without its version, such as `Chrome`. */
  browser?: string;
  /** Width and height in CSS pixels, such as `1440x900`. */
  screenSize?: string;
};
