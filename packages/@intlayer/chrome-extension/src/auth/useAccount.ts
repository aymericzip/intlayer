import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { type Account, getAccount } from './session';

/** Account of the browser session, and whether it could be read. */
export type AccountState = {
  account: Account | null;
  status: 'loading' | 'ready' | 'error';
  refresh: () => Promise<void>;
};

/**
 * Keeps the account in step with sign-in and sign-out in the browser.
 *
 * @param backendUrl - Origin of the backend of the Studio instance.
 */
export const useAccount = (backendUrl: string): AccountState => {
  const [account, setAccount] = useState<Account | null>(null);
  const [status, setStatus] = useState<AccountState['status']>('loading');
  const currentRequestNumberRef = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequest = ++currentRequestNumberRef.current;
    try {
      const nextAccount = await getAccount(backendUrl);
      if (currentRequest !== currentRequestNumberRef.current) return;
      setAccount(nextAccount);
      setStatus('ready');
    } catch {
      if (currentRequest !== currentRequestNumberRef.current) return;
      setAccount(null);
      setStatus('error');
    }
  }, [backendUrl]);

  useEffect(() => {
    // The account of another instance says nothing about this one
    setAccount(null);
    setStatus('loading');
    void refresh();
    const refreshOnFocus = () => void refresh();
    const refreshOnVisibility = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    window.addEventListener('focus', refreshOnFocus);
    document.addEventListener('visibilitychange', refreshOnVisibility);
    const interval = window.setInterval(refreshOnVisibility, 30_000);
    return () => {
      currentRequestNumberRef.current++;
      window.removeEventListener('focus', refreshOnFocus);
      document.removeEventListener('visibilitychange', refreshOnVisibility);
      window.clearInterval(interval);
    };
  }, [refresh]);

  return { account, status, refresh };
};
