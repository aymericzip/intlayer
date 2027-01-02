import { useEffect, useState } from 'preact/hooks';
import {
  clearForcedFlags,
  type FlagValue,
  type ForcedFlags,
  getForcedUrl,
  getUnforcedUrl,
  readForcedFlags,
} from './forcedFlags';

/** Inspected tab whose flags are forced. */
export type ForcedFlagsTab = {
  tabId: number | null;
  pageUrl: string;
  onNavigate: (url: string) => void;
};

/** Values of the flags forced in the inspected tab, and how to change them. */
export const useForcedFlags = ({
  tabId,
  pageUrl,
  onNavigate,
}: ForcedFlagsTab): {
  forcedFlags: ForcedFlags;
  forceFlag: (flagKey: string, value: FlagValue) => Promise<void>;
  /** Shows the page as its visitors get it. */
  stopForcing: () => Promise<void>;
} => {
  const [forcedFlags, setForcedFlags] = useState<ForcedFlags>({});

  useEffect(() => {
    if (tabId === null) return;

    let isStale = false;

    void readForcedFlags(tabId, pageUrl)
      .catch(() => ({}))
      .then((tabFlags) => {
        if (!isStale) setForcedFlags(tabFlags);
      });

    return () => {
      isStale = true;
    };
  }, [tabId, pageUrl]);

  return {
    forcedFlags,
    forceFlag: async (flagKey, value) => {
      if (tabId === null) return;

      // Read again: the A/B tests and the flags share these values
      const tabFlags = await readForcedFlags(tabId, pageUrl).catch(() => ({}));

      onNavigate(getForcedUrl(pageUrl, { ...tabFlags, [flagKey]: value }));
    },
    stopForcing: async () => {
      if (tabId === null) return;

      await clearForcedFlags(tabId);
      setForcedFlags({});

      const unforcedUrl = getUnforcedUrl(pageUrl);
      if (unforcedUrl === pageUrl) await chrome.tabs.reload(tabId);
      else onNavigate(unforcedUrl);
    },
  };
};
