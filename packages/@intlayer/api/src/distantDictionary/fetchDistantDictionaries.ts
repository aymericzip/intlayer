import type { DictionaryAPI } from '@intlayer/backend-contract/dictionary';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createIntlayerCMS } from '../cms/createIntlayerCMS';
import { dictionaryEndpoint } from '../getIntlayerAPI/dictionary';

/**
 * Fetch distant dictionary
 */
export const fetchDistantDictionaries = async (
  intlayerConfig: IntlayerConfig
): Promise<DictionaryAPI[] | null | undefined> => {
  try {
    const { clientId, clientSecret } = intlayerConfig.auth;

    if (!clientId || !clientSecret) {
      throw new Error(
        'Missing OAuth2 client ID or client secret. To get access token go to https://studio.intlayer.org/projects.'
      );
    }

    const dictionary = dictionaryEndpoint(createIntlayerCMS(intlayerConfig));

    // Fetch the dictionary list
    const getDictionaryResult = await dictionary.getDictionaries();

    const distantDictionaries = getDictionaryResult.data;

    return distantDictionaries;
  } catch (error) {
    console.error(error);
    return undefined;
  }
};
