import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getIntlayerAPI } from '@intlayer/api';
import type { IntlayerConfig } from '@intlayer/types/config';

const SESSION_FILE_NAME = 'cli-session.json';
/** Signing out must not wait for an unreachable backend. */
const REVOCATION_TIMEOUT_MS = 5000;

export type CliSessionData = {
  token: string;
  expiresAt: string; // ISO date string
};

const getSessionFilePath = (config: IntlayerConfig): string =>
  join(config.system.tempDir, SESSION_FILE_NAME);

export const writeCliSessionToken = async (
  config: IntlayerConfig,
  token: string,
  expiresAt: Date
): Promise<void> => {
  const filePath = getSessionFilePath(config);

  await mkdir(config.system.tempDir, { recursive: true });

  const data: CliSessionData = { token, expiresAt: expiresAt.toISOString() };
  await writeFile(filePath, JSON.stringify(data, null, 2), { mode: 0o600 });
};

export const readCliSessionToken = async (
  config: IntlayerConfig
): Promise<CliSessionData | null> => {
  const filePath = getSessionFilePath(config);

  try {
    const raw = await readFile(filePath, 'utf8');
    const data: CliSessionData = JSON.parse(raw);

    if (!data.token || !data.expiresAt) {
      return null;
    }

    if (new Date() >= new Date(data.expiresAt)) {
      await clearCliSessionToken(config);
      return null;
    }

    return data;
  } catch {
    return null;
  }
};

export const clearCliSessionToken = async (
  config: IntlayerConfig
): Promise<void> => {
  try {
    await unlink(getSessionFilePath(config));
  } catch {
    // Ignore errors (file may not exist)
  }
};

/**
 * Signs out: revokes the stored session token, then removes it. A backend
 * that cannot be reached, or too old to revoke it, does not prevent it.
 *
 * @param config - Configuration of the project.
 */
export const logoutCliSession = async (
  config: IntlayerConfig
): Promise<void> => {
  const session = await readCliSessionToken(config);

  if (session) {
    try {
      await getIntlayerAPI(
        { headers: { Authorization: `Bearer ${session.token}` } },
        { auth: { backendURL: config.auth.backendURL } }
      ).oAuth.revokeCliSession({
        signal: AbortSignal.timeout(REVOCATION_TIMEOUT_MS),
      });
    } catch {
      // Expires on its own
    }
  }

  await clearCliSessionToken(config);
};
