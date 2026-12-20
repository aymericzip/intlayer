import type { Locale } from '@intlayer/types/allLocales';
import type {
  ContentFormat,
  ContentPath,
  SplitKeysMode,
} from '@intlayer/types/contentRule';
import type { DictionaryLocation } from '@intlayer/types/dictionary';
import type { FilePathPattern } from '@intlayer/types/filePathPattern';
import type { Plugin } from '@intlayer/types/plugin';

export type ContentRulePluginOptions = {
  /** Name of the plugin. */
  name: string;
  /** Files of the plugin. */
  source: FilePathPattern;
  /** Location of the dictionaries, or free name of the source. */
  location?: DictionaryLocation | (string & {});
  priority?: number;
  format?: ContentFormat;
  splitKeys?: SplitKeysMode;
  /** Locale of the files whose path has none. */
  locale?: Locale;
  /** Never write to the files. */
  isReadOnly?: boolean;
};

const isDictionaryLocation = (
  location: string | undefined
): location is DictionaryLocation =>
  location === 'local' || location === 'hybrid' || location === 'remote';

/**
 * Plugin standing for a content rule: what the deprecated sync plugins are
 * made of.
 */
export const createContentRulePlugin = ({
  name,
  source,
  location,
  priority,
  format,
  splitKeys,
  locale,
  isReadOnly,
}: ContentRulePluginOptions): Plugin => ({
  name,
  contentRule: {
    content: source as ContentPath,
    ...(format !== undefined && { format }),
    ...(splitKeys !== undefined && { splitKeys }),
    ...(locale !== undefined && { locale }),
    ...(priority !== undefined && { priority }),
    ...(isReadOnly && { readOnly: true }),
    ...(isDictionaryLocation(location)
      ? { location }
      : location !== undefined && { name: location }),
  },
});
