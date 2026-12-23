import type {
  Dictionary,
  QualifiedDictionaryGroup,
} from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { onServerLiveRead, retainLiveConnection } from './liveConnection';
import {
  addLiveDictionaryListener,
  getLiveDictionaryResolver,
  getLiveReadMode,
  getTransferredLiveDictionary,
  isLiveDictionary,
  readLiveDictionary,
} from './liveStore';
import { getLiveSyncBaseURL, isServerEnvironment } from './liveSyncURL';
import { readPendingLiveTransfer } from './liveTransfer';

const isPlainDictionary = (
  dictionary: Dictionary | QualifiedDictionaryGroup
): dictionary is Dictionary =>
  typeof dictionary?.key === 'string' && !('qualifierTypes' in dictionary);

/**
 * The dictionary to interpret: the live one when its key changed in the CMS
 * since the build, else the given one. Called by `getDictionary` for every
 * import mode, in the mode of the current read (`readWithLiveMode`).
 * Qualified dictionaries (variants, collections) stay bundled.
 *
 * @param dictionary - The bundled dictionary or per-locale chunk.
 * @param locale - The resolved locale.
 */
export const resolveLiveDictionary = <
  T extends Dictionary | QualifiedDictionaryGroup,
>(
  dictionary: T,
  locale: LocalesValues | undefined
): T | Dictionary => {
  const mode = getLiveReadMode();

  if (
    mode === 'bundle' ||
    locale === undefined ||
    !isPlainDictionary(dictionary) ||
    isLiveDictionary(dictionary) ||
    !getLiveSyncBaseURL()
  ) {
    return dictionary;
  }

  if (mode === 'hydration') {
    readPendingLiveTransfer();
    // Registers the read: a newer revision still loads, then notifies the key
    readLiveDictionary(dictionary, String(locale));

    return (
      getTransferredLiveDictionary(dictionary.key, String(locale)) ?? dictionary
    );
  }

  if (isServerEnvironment()) onServerLiveRead();
  else readPendingLiveTransfer();

  const readLive = () => readLiveDictionary(dictionary, String(locale));
  const resolveDictionary = getLiveDictionaryResolver();

  return resolveDictionary
    ? resolveDictionary(dictionary, String(locale), readLive)
    : readLive();
};

/**
 * Listens to the changes of one key, and keeps the browser connected to
 * `intlayer live` while listened.
 *
 * @returns The function removing the listener.
 */
export const subscribeLiveDictionary = (
  key: string,
  listener: () => void
): (() => void) => {
  const removeListener = addLiveDictionaryListener(key, listener);
  const releaseConnection = retainLiveConnection();

  return () => {
    removeListener();
    releaseConnection();
  };
};
