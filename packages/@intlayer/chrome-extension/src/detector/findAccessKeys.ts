import type { RawPageSignals } from './types';

/**
 * `auth.clientId` as bundlers write it, quotes escaped or not. Studio keys are
 * 32 hexadecimal characters, which leaves out the ids of other services.
 */
const CLIENT_ID_PATTERN =
  /\bclientId\\?["']?\s*[:=]\s*\\?["'`]([0-9a-f]{32})\\?["'`]/g;

/**
 * Finds the public access keys (`auth.clientId`) shipped in the code of a page.
 * They tell which Studio project the site belongs to.
 *
 * @param signals - Scripts and HTML of the page.
 */
export const findAccessKeys = ({
  scripts,
  html,
}: Pick<RawPageSignals, 'scripts' | 'html'>): string[] => [
  ...new Set(
    [...scripts, html].flatMap((source) =>
      Array.from(
        source.matchAll(CLIENT_ID_PATTERN),
        ([, clientId = '']) => clientId
      )
    )
  ),
];
