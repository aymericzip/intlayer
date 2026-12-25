import type { CliSessionData } from '@intlayer/cli';

/** How a project is connected to Studio, as known on this machine. */
export type StudioAccount =
  | { kind: 'session'; expiresAt: Date }
  | { kind: 'accessKey' }
  | { kind: 'disconnected' };

/**
 * The connection the CLI would use: its session first, else the access key.
 * Read locally: the server may have revoked it since.
 */
export const resolveStudioAccount = (
  session: CliSessionData | null,
  credentials: { clientId?: string; clientSecret?: string } | undefined
): StudioAccount => {
  if (session) {
    return { kind: 'session', expiresAt: new Date(session.expiresAt) };
  }

  return credentials?.clientId && credentials.clientSecret
    ? { kind: 'accessKey' }
    : { kind: 'disconnected' };
};
