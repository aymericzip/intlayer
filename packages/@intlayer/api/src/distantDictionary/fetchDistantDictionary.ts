import type { DictionaryAPI } from '@intlayer/backend-contract/dictionary';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createIntlayerCMS } from '../cms/createIntlayerCMS';
import { dictionaryEndpoint } from '../getIntlayerAPI/dictionary';

/**
 * Fetch distant dictionary
 */
export const fetchDistantDictionary = async (
  dictionaryKey: string,
  intlayerConfig: IntlayerConfig
): Promise<DictionaryAPI | undefined> => {
  try {
    const { clientId, clientSecret } = intlayerConfig.auth;

    if (!clientId || !clientSecret) {
      throw new Error(
        'Missing OAuth2 client ID or client secret. To get access token go to https://studio.intlayer.org/projects.'
      );
    }

    const dictionary = dictionaryEndpoint(createIntlayerCMS(intlayerConfig));

    // Fetch the dictionary
    const getDictionaryResult = await dictionary.getDictionary(dictionaryKey);

    const distantDictionary = getDictionaryResult.data;

    if (!distantDictionary) {
      throw new Error(`Dictionary ${dictionaryKey} not found on remote`);
    }

    return distantDictionary;
  } catch (error) {
    console.error(error);
    return undefined;
  }
};
