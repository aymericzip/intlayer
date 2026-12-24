import type { SessionAPI } from '@intlayer/backend-contract/session';

const MAX_ATTEMPTS = 3;
const RETRY_DELAY = 1000;

/**
 * Waits for the session that a verified email opens in another tab. The email
 * is marked as verified right before that tab receives the cookie, so the
 * first read may come too early.
 *
 * @returns Whether the browser is signed in
 */
export const waitForSession = async (
  readSession: () => Promise<SessionAPI | null | undefined>,
  retryDelay: number = RETRY_DELAY
): Promise<boolean> => {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const session = await readSession();

    if (session?.user) return true;

    if (attempt < MAX_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    }
  }

  return false;
};
