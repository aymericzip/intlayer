/** Longest signature sent; the backend refuses longer ones. */
const MAX_SIGNATURE_LENGTH = 512;

/**
 * Traits of the device that stay the same on every site: screen, processor
 * cores, platform, touch points, time zone and languages. The zoom, which each
 * site has its own, is left out.
 *
 * Reading them recognizes a device without storing anything on it, so they are
 * only read with `analytics.deviceSignature` and the cookies of the provider
 * enabled. The backend counts the screen sizes and the iPads, and only keeps the
 * hash of the signature for the members of the project.
 *
 * @returns The signature, `undefined` outside a browser.
 */
export const getDeviceSignature = (): string | undefined => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return undefined;
  }

  try {
    const { screen } = window;

    return [
      `${screen?.width}x${screen?.height}x${screen?.colorDepth}`,
      navigator.hardwareConcurrency,
      navigator.platform,
      navigator.maxTouchPoints,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      navigator.languages?.join(','),
    ]
      .map((trait) => trait ?? '')
      .join('|')
      .slice(0, MAX_SIGNATURE_LENGTH);
  } catch {
    // A privacy extension can block these reads
    return undefined;
  }
};
