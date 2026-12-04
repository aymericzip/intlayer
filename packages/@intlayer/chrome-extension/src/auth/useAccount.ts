import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { type Account, getAccount } from './session';

/** Keeps the account in step with sign-in and sign-out in the browser. */
export const useAccount = () => {
  const [account, setAccount] = useState<Account | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );
  const currentRequestNumberRef = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequest = ++currentRequestNumberRef.current;
    try {
      const nextAccount = await getAccount();
      if (currentRequest !== currentRequestNumberRef.current) return;
      setAccount(nextAccount);
      setStatus('ready');
    } catch {
      if (currentRequest !== currentRequestNumberRef.current) return;
      setAccount(null);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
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
