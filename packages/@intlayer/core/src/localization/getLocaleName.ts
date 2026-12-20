import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { CachedIntl } from '../utils/intl';

/**
 * Upper-cases the first letter of a locale name, using the casing rules of the
 * locale the name is written in.
 *
 * Engines disagree on the casing of language names: V8 (Node, Chrome) returns
 * the mid-sentence form ("русский", "español"), while JavaScriptCore (Bun,
 * Safari) applies the CLDR menu form ("Русский", "Español"). A server and a
 * browser on different engines would render different text and break
 * hydration, so the menu form is enforced everywhere.
 */
const capitalizeLocaleName = (
  localeName: string,
  targetLocale: LocalesValues
): string =>
  localeName.charAt(0).toLocaleUpperCase(targetLocale) + localeName.slice(1);

/**
 * Returns the name of `displayLocale`, written in `targetLocale`, starting
 * with an upper-case letter so it renders identically on every engine.
 *
 * @example
 * getLocaleName(Locales.FRENCH); // "Français"
 * getLocaleName(Locales.FRENCH, Locales.ENGLISH); // "French"
 */
export const getLocaleName = (
  displayLocale: LocalesValues,
  targetLocale: LocalesValues = displayLocale
): string => {
  // `Intl.DisplayNames` is heavy to build (it parses CLDR data), so the instance is cached
  const displayNames = new CachedIntl.DisplayNames(targetLocale, {
    type: 'language',
  });

  const localeName: string | undefined = displayNames.of(displayLocale);

  if (!localeName) return 'Unknown locale';

  // Without CLDR data the engine echoes the code back: keep it as is
  if (localeName === displayLocale) return localeName;

  return capitalizeLocaleName(localeName, targetLocale);
};
