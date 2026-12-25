import { type FileDecorationProvider, ThemeColor, Uri } from 'vscode';
import type { MissingLocales } from './missingLocales';

/** Scheme of the tree rows' URIs, which only carry their decoration. */
const DICTIONARY_ROW_SCHEME = 'intlayer-dictionary';

/** Badges hold two characters at most. */
const MAX_BADGE_COUNT = 99;

/**
 * URI of a dictionary row. The missing locale counts are part of it, so a row
 * whose counts change gets a new decoration without any change event.
 */
export const createDictionaryRowUri = (
  dictionaryKey: string,
  { all, required }: MissingLocales
): Uri =>
  Uri.from({
    scheme: DICTIONARY_ROW_SCHEME,
    path: `/${dictionaryKey}`,
    query: `${all.length}/${required.length}`,
  });

/** Colors incomplete dictionaries, with their number of missing locales. */
export const dictionaryDecorationProvider: FileDecorationProvider = {
  provideFileDecoration: ({ scheme, query }) => {
    if (scheme !== DICTIONARY_ROW_SCHEME) return undefined;

    const [missingLocaleCount, requiredCount] = query.split('/').map(Number);

    if (!missingLocaleCount) return undefined;

    return {
      badge: String(Math.min(missingLocaleCount, MAX_BADGE_COUNT)),
      color: new ThemeColor(
        requiredCount ? 'list.errorForeground' : 'list.warningForeground'
      ),
      tooltip: `${missingLocaleCount} missing locale(s)`,
    };
  },
};
