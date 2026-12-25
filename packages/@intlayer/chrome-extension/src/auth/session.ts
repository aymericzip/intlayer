import { DEFAULT_BACKEND_URL } from '../scan/scanClient';

/** Account information needed by the extension. */
export type Account = {
  name: string;
  email: string;
};

/**
 * Reads the shared Intlayer browser session without storing its credentials.
 *
 * @param backendUrl - Origin of the backend of the Studio instance.
 */
export const getAccount = async (
  backendUrl: string = DEFAULT_BACKEND_URL
): Promise<Account | null> => {
  const response = await fetch(`${backendUrl}/api/auth/get-session`, {
    credentials: 'include',
    cache: 'no-store',
  });

  if (!response.ok) throw new Error('Could not retrieve the Intlayer session');

  const session: unknown = await response.json();
  if (session === null) return null;
  if (typeof session !== 'object' || !('user' in session)) {
    throw new Error('Invalid Intlayer session');
  }
  const user = session.user;
  if (
    typeof user !== 'object' ||
    user === null ||
    !('email' in user) ||
    typeof user.email !== 'string'
  ) {
    throw new Error('Invalid Intlayer account');
  }

  return {
    email: user.email,
    name: 'name' in user && typeof user.name === 'string' ? user.name : '',
  };
};
