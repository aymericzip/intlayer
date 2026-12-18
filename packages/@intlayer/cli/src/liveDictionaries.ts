import { readdirSync, readFileSync, statSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { basename, extname, resolve } from 'node:path';
import { assertPathWithin } from '@intlayer/config/utils';
import { getPerLocaleDictionary } from '@intlayer/core/plugins';
import { getDictionaryRevision } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { MergedDictionary } from './liveServerState';

const JSON_EXTENSION = '.json';

const DICTIONARIES_ROUTE = 'dictionaries';
const UNMERGED_DICTIONARIES_ROUTE = 'unmerged_dictionaries';

/** CORS headers of every live route. */
export const LIVE_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, If-None-Match',
  'Access-Control-Expose-Headers': 'ETag',
} as const;

/** A dictionary at a revision never changes. */
const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';

type CachedFile<Value> = {
  /** Modification time and size of the file the value was parsed from. */
  signature: string;
  value: Value;
};

export type DictionaryFileReader<Value> = {
  /**
   * Value of `<directory>/<key>.json`, read again only when the file changed.
   * While the file is being rewritten (unparsable), the last valid value is
   * served.
   *
   * @returns `undefined` when the file is missing, or the key escapes the
   *          directory.
   */
  read: (key: string) => Value | undefined;
  /** Values of every `.json` file of the directory, by key. */
  readAll: () => Record<string, Value>;
};

/**
 * Reads the dictionaries `intlayer live` serves, from the files of
 * `.intlayer`. Reading the files (not `require`, whose cache keeps the first
 * content) serves every change written by the CMS, a build or the watcher.
 *
 * @param directory - Directory holding one `<key>.json` file per dictionary.
 *
 * @example
 * ```ts
 * const dictionaryReader = createDictionaryFileReader<Dictionary>(
 *   configuration.system.dictionariesDir
 * );
 * dictionaryReader.read('home'); // content of .intlayer/dictionary/home.json
 * ```
 */
export const createDictionaryFileReader = <Value>(
  directory: string
): DictionaryFileReader<Value> => {
  const cachedFiles = new Map<string, CachedFile<Value>>();

  const read = (key: string): Value | undefined => {
    const filePath = resolve(directory, `${key}${JSON_EXTENSION}`);

    try {
      assertPathWithin(filePath, directory);
    } catch {
      return undefined;
    }

    let signature: string;

    try {
      const fileStats = statSync(filePath);
      signature = `${fileStats.mtimeMs}:${fileStats.size}`;
    } catch {
      cachedFiles.delete(key);
      return undefined;
    }

    const cachedFile = cachedFiles.get(key);

    if (cachedFile?.signature === signature) return cachedFile.value;

    try {
      const value = JSON.parse(readFileSync(filePath, 'utf-8')) as Value;

      cachedFiles.set(key, { signature, value });

      return value;
    } catch {
      // Partly written: the next read parses the complete file
      return cachedFile?.value;
    }
  };

  const readAll = (): Record<string, Value> => {
    let fileNames: string[];

    try {
      fileNames = readdirSync(directory);
    } catch {
      return {};
    }

    const values: Record<string, Value> = {};

    for (const fileName of fileNames) {
      if (extname(fileName) !== JSON_EXTENSION) continue;

      const key = basename(fileName, JSON_EXTENSION);
      const value = read(key);

      if (value !== undefined) values[key] = value;
    }

    return values;
  };

  return { read, readAll };
};

export type LiveDictionaryRoutes = {
  /**
   * Answers `GET /dictionaries`, `/dictionaries/:key`,
   * `/dictionaries/:key/:locale`, `/unmerged_dictionaries` and
   * `/unmerged_dictionaries/:key`.
   *
   * @returns Whether the request was answered.
   */
  handleRequest: (
    request: IncomingMessage,
    response: ServerResponse
  ) => boolean;
};

/**
 * Splits the path of a request, query string removed: its first segment as
 * written, then the others decoded.
 *
 * @returns `parameters` is `undefined` when one is not valid percent-encoding.
 */
const parseRequestPath = (
  url: string | undefined
): { route?: string; parameters?: string[]; revision?: string } => {
  const [path, query] = (url ?? '/').split('?');
  const [route, ...encodedParameters] = (path ?? '').split('/').filter(Boolean);
  const revision = new URLSearchParams(query).get('revision') ?? undefined;

  try {
    return {
      route,
      parameters: encodedParameters.map(decodeURIComponent),
      revision,
    };
  } catch {
    return { route };
  }
};

/**
 * Dictionary routes of `intlayer live`, read from the files of `.intlayer` on
 * each request, so every change written by the CMS is served at once.
 *
 * `/dictionaries/:key/:locale` answers the per-locale dictionary the build
 * writes for `importMode: 'dynamic'`: the shape the generated `fetch` loaders
 * hand to the hooks. An unknown dictionary answers a non-JSON `404`, so they
 * fall back to the content of the build.
 *
 * @param configuration - The resolved Intlayer configuration.
 */
/**
 * Answers the dictionary routes of `intlayer live`:
 * - `/dictionaries`, `/dictionaries/:key`: merged dictionaries;
 * - `/dictionaries/:key/:locale?revision=`: one locale, as the chunks of
 *   `importMode: 'dynamic'`, with its revision;
 * - `/unmerged_dictionaries`, `/unmerged_dictionaries/:key`: as built.
 *
 * @param configuration - The resolved Intlayer configuration.
 * @param readDictionaries - The merged dictionaries (CMS changes included).
 */
export const createLiveDictionaryRoutes = (
  configuration: IntlayerConfig,
  readDictionaries: {
    getDictionary: (key: string) => MergedDictionary | undefined;
    getDictionaries: () => Record<string, MergedDictionary>;
  }
): LiveDictionaryRoutes => {
  const unmergedDictionaryReader = createDictionaryFileReader<Dictionary[]>(
    configuration.system.unmergedDictionariesDir
  );

  const sendJSON = (
    response: ServerResponse,
    value: unknown,
    cacheControl = 'no-store'
  ) => {
    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      ...LIVE_CORS_HEADERS,
    });
    response.end(JSON.stringify(value));
  };

  const sendNotFound = (response: ServerResponse) => {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not Found');
  };

  return {
    handleRequest: (request, response) => {
      const { route, parameters, revision } = parseRequestPath(request.url);

      if (
        route !== DICTIONARIES_ROUTE &&
        route !== UNMERGED_DICTIONARIES_ROUTE
      ) {
        return false;
      }

      if (!parameters) {
        sendNotFound(response);
        return true;
      }

      const [key, locale] = parameters;

      if (route === UNMERGED_DICTIONARIES_ROUTE) {
        sendJSON(
          response,
          key
            ? (unmergedDictionaryReader.read(key) ?? null)
            : unmergedDictionaryReader.readAll()
        );
        return true;
      }

      if (!key) {
        sendJSON(response, readDictionaries.getDictionaries());
        return true;
      }

      const dictionary = readDictionaries.getDictionary(key);

      if (!dictionary) {
        sendNotFound(response);
        return true;
      }

      if (!locale) {
        sendJSON(response, dictionary);
        return true;
      }

      const currentRevision =
        dictionary.revision ?? getDictionaryRevision(dictionary);

      // Same chunk as the build writes for `importMode: 'dynamic'`, so the
      // generated `fetch` loaders read it like their fallback chunk
      sendJSON(
        response,
        {
          ...getPerLocaleDictionary(
            dictionary as Dictionary,
            locale as LocalesValues,
            configuration.internationalization.defaultLocale
          ),
          revision: currentRevision,
        },
        // An outdated revision is answered with the current content: never
        // cached under the old URL
        revision === currentRevision ? IMMUTABLE_CACHE_CONTROL : 'no-store'
      );
      return true;
    },
  };
};
