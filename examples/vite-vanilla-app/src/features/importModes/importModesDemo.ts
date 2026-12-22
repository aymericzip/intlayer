import { getIntlayer, getLocaleName, localeMap } from 'intlayer';
import { useIntlayer, useLocale } from 'vanilla-intlayer';
import { codeBlock } from '../../components/ui/codeBlock';
import {
  defineAction,
  defineRegion,
  type Region,
} from '../../components/ui/dom';
import { html, type SafeHtml } from '../../components/ui/html';
import { notice } from '../../components/ui/notice';
import { panel } from '../../components/ui/panel';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import {
  type RequestMatcher,
  watchDictionaryRequests,
} from './dictionaryRequests';

/**
 * In production, the dynamic dictionaries a page renders are grouped into one
 * chunk per locale (`intlayer-<entry>-<locale>-<hash>.js`).
 */
const GROUPED_LOCALE_CHUNK = /\/intlayer-[^/]+-[a-z]{2}(-[A-Z]{2})?-[^/]+\.js$/;

const IMPORT_MODES = [
  { mode: 'static', dictionaryKey: 'import-mode-static' },
  { mode: 'dynamic', dictionaryKey: 'import-mode-dynamic' },
  { mode: 'fetch', dictionaryKey: 'import-mode-fetch' },
] as const;

type ModeDictionaryKey = (typeof IMPORT_MODES)[number]['dictionaryKey'];

const REQUEST_MATCHERS: Record<ModeDictionaryKey, RequestMatcher> = {
  'import-mode-static': (path) => path.includes('import-mode-static'),
  'import-mode-dynamic': (path) =>
    path.includes('import-mode-dynamic') ||
    (GROUPED_LOCALE_CHUNK.test(path) && !path.includes('import-mode-fetch')),
  'import-mode-fetch': (path) => path.includes('import-mode-fetch'),
};

/** `useIntlayer` is the same call in every mode: only the build differs. */
const readDescription = (dictionaryKey: ModeDictionaryKey): string => {
  switch (dictionaryKey) {
    case 'import-mode-static':
      return useIntlayer('import-mode-static').description.value;
    case 'import-mode-dynamic':
      return useIntlayer('import-mode-dynamic').description.value;
    case 'import-mode-fetch':
      return useIntlayer('import-mode-fetch').description.value;
  }
};

/**
 * The text of a dictionary. A dynamic or fetch dictionary is empty until its
 * locale has loaded: `.onChange` (see `mountImportModesDemo`) renders it then.
 */
const contentRegions = Object.fromEntries(
  IMPORT_MODES.map(({ dictionaryKey }) => [
    dictionaryKey,
    defineRegion(`import-modes-content-${dictionaryKey}`, () => {
      const description = readDescription(dictionaryKey);

      return description
        ? html`<p class="text-sm">${description}</p>`
        : html`<p class="text-sm text-neutral">
            ${useIntlayer('import-modes-card').loading}
          </p>`;
    }),
  ])
) as Record<ModeDictionaryKey, Region>;

/** Requests seen per dictionary, filled in the browser only. */
const requestPathsByKey = new Map<ModeDictionaryKey, string[]>();

const requestRegions = Object.fromEntries(
  IMPORT_MODES.map(({ dictionaryKey }) => [
    dictionaryKey,
    defineRegion(
      `import-modes-requests-${dictionaryKey}`,
      () => {
        const { requests, noRequest } = useIntlayer('import-modes-card');
        const requestPaths = requestPathsByKey.get(dictionaryKey) ?? [];

        return html`<div class="mb-1.5 text-xs text-neutral">${requests}</div>
          ${
            requestPaths.length === 0
              ? html`<div class="text-xs text-neutral">${noRequest}</div>`
              : html`<ul class="space-y-1 font-mono text-xs">
                  ${requestPaths.map(
                    (path) =>
                      html`<li dir="ltr" class="wrap-break-word">
                        GET ${path}
                      </li>`
                  )}
                </ul>`
          }`;
      },
      { className: 'mt-4 border-t border-border pt-3' }
    ),
  ])
) as Record<ModeDictionaryKey, Region>;

/** Description loaded by the last click on a locale button. */
let loadedDescription: string | undefined;

const loadedRegion = defineRegion('import-modes-loaded', () =>
  loadedDescription
    ? html`<p class="mt-3 rounded-lg bg-background px-4 py-3 text-sm">
        ${loadedDescription}
      </p>`
    : html``
);

/** Loads a dictionary from an event handler, for any locale. */
const LOAD_ACTION = defineAction('import-modes:load', async (button) => {
  const locale = useLocale().availableLocales.find(
    (availableLocale) => availableLocale === button.dataset.locale
  );

  if (!locale) return;

  const { description } = await getIntlayer('import-mode-dynamic', locale);

  loadedDescription = description;
  loadedRegion.refresh();
});

/** The three import modes side by side, with the requests each one makes. */
export const renderImportModesDemo = (): SafeHtml => {
  const content = useIntlayer('import-modes-card');
  const { locale: currentLocale } = useLocale();
  const { visibleLocales } = getVisibleLocales(
    localeMap(({ locale }) => locale),
    currentLocale
  );

  return html`<div class="flex flex-col gap-4">
    ${import.meta.env.DEV ? notice(content.devNotice, 'warning') : ''}
    <div class="grid gap-4 lg:grid-cols-3">
      ${IMPORT_MODES.map(({ mode, dictionaryKey }) =>
        panel({
          title: codeBlock({
            code: `importMode: '${mode}'`,
            language: 'typescript',
            inline: true,
          }),
          content: html`${contentRegions[dictionaryKey].render()}
          ${requestRegions[dictionaryKey].render()}`,
        })
      )}
    </div>
    ${panel({
      title: content.outsideTitle,
      content: html`<p class="mb-3 text-sm text-neutral">
          ${content.outsideDescription}
        </p>
        <div class="flex flex-wrap gap-2">
          ${visibleLocales.map(
            (locale) =>
              html`<button
                type="button"
                data-click="${LOAD_ACTION}"
                data-locale="${locale}"
                class="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-card-hover"
              >
                ${content.load} ${getLocaleName(locale)}
              </button>`
          )}
        </div>
        ${loadedRegion.render()}`,
    })}
  </div>`;
};

let isMounted = false;

/**
 * Renders each dictionary again when its locale loads (`.onChange`), and lists
 * the requests of each one. Runs once: `.onChange` has no unsubscribe.
 */
export const mountImportModesDemo = (): void => {
  if (isMounted) return;
  isMounted = true;

  useIntlayer('import-mode-dynamic').onChange(() =>
    contentRegions['import-mode-dynamic'].refresh()
  );
  useIntlayer('import-mode-fetch').onChange(() =>
    contentRegions['import-mode-fetch'].refresh()
  );

  for (const { dictionaryKey } of IMPORT_MODES) {
    watchDictionaryRequests(REQUEST_MATCHERS[dictionaryKey], (requestPaths) => {
      requestPathsByKey.set(dictionaryKey, requestPaths);
      requestRegions[dictionaryKey].refresh();
    });
  }
};
