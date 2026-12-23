import type { JSX } from '@solidjs/web';
import { getIntlayer, getLocaleName, localeMap } from 'intlayer';
import { useIntlayer, useLocale } from 'solid-intlayer';
import { type Component, createMemo, createSignal, Loading } from 'solid-js';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import {
  type RequestMatcher,
  useDictionaryRequests,
} from './useDictionaryRequests';

/**
 * In production, the dynamic dictionaries a page renders are grouped into one
 * chunk per locale (`intlayer-<entry>-<locale>-<hash>.js`).
 */
const GROUPED_LOCALE_CHUNK = /\/intlayer-[^/]+-[a-z]{2}(-[A-Z]{2})?-[^/]+\.js$/;

const REQUEST_MATCHERS: Record<
  'import-mode-static' | 'import-mode-dynamic' | 'import-mode-fetch',
  RequestMatcher
> = {
  'import-mode-static': (path) => path.includes('import-mode-static'),
  'import-mode-dynamic': (path) =>
    path.includes('import-mode-dynamic') ||
    (GROUPED_LOCALE_CHUNK.test(path) && !path.includes('import-mode-fetch')),
  'import-mode-fetch': (path) => path.includes('import-mode-fetch'),
};

type ModeDictionaryKey = keyof typeof REQUEST_MATCHERS;

const RequestList: Component<{ dictionaryKey: ModeDictionaryKey }> = (
  props
) => {
  const content = useIntlayer('import-modes-card');
  const requestPaths = useDictionaryRequests(
    REQUEST_MATCHERS[props.dictionaryKey]
  );

  return (
    <div class="mt-4 border-t border-border pt-3">
      <div class="mb-1.5 text-xs text-neutral">{content.requests}</div>
      {requestPaths().length === 0 ? (
        <div class="text-xs text-neutral">{content.noRequest}</div>
      ) : (
        <ul dir="ltr" class="space-y-1 font-mono text-xs">
          {requestPaths().map((path) => (
            <li class="wrap-break-word">GET {path}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

const ModePanel: Component<{
  mode: string;
  dictionaryKey: ModeDictionaryKey;
  children: JSX.Element;
}> = (props) => {
  const content = useIntlayer('import-modes-card');

  return (
    <Panel
      title={
        <CodeBlock
          inline
          language="typescript"
          code={`importMode: '${props.mode}'`}
        />
      }
    >
      <Loading fallback={<p class="text-sm text-neutral">{content.loading}</p>}>
        {props.children}
      </Loading>
      <RequestList dictionaryKey={props.dictionaryKey} />
    </Panel>
  );
};

/**
 * `useIntlayer` is the same call in every mode: only the build differs. It is
 * called in the component body, never in the JSX: an expression re-runs, and
 * would create a new dictionary read each time.
 */
const StaticContent: Component = () => {
  const content = useIntlayer('import-mode-static');

  return <p class="text-sm">{content.description}</p>;
};

const DynamicContent: Component = () => {
  const content = useIntlayer('import-mode-dynamic');

  return <p class="text-sm">{content.description}</p>;
};

const FetchContent: Component = () => {
  const content = useIntlayer('import-mode-fetch');

  return <p class="text-sm">{content.description}</p>;
};

/** Loads a dictionary from an event handler, for any locale. */
const OutsideComponent: Component = () => {
  const content = useIntlayer('import-modes-card');
  const { locale: currentLocale } = useLocale();
  // A memo: computed once in the body, the list would miss locale changes
  const visibleLocales = createMemo(
    () =>
      getVisibleLocales(
        localeMap(({ locale }) => locale),
        currentLocale()
      ).visibleLocales
  );
  const [loadedDescription, setLoadedDescription] = createSignal<string>();

  return (
    <Panel title={content.outsideTitle}>
      <p class="mb-3 text-sm text-neutral">{content.outsideDescription}</p>
      <div class="flex flex-wrap gap-2">
        {visibleLocales().map((locale) => (
          <button
            type="button"
            onClick={async () => {
              const { description } = await getIntlayer(
                'import-mode-dynamic',
                locale
              );
              setLoadedDescription(description);
            }}
            class="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-card-hover"
          >
            {content.load} {getLocaleName(locale)}
          </button>
        ))}
      </div>
      {loadedDescription() && (
        <p class="mt-3 rounded-lg bg-background px-4 py-3 text-sm">
          {loadedDescription()}
        </p>
      )}
    </Panel>
  );
};

/** The three import modes side by side, with the requests each one makes. */
export const ImportModesDemo: Component = () => {
  const content = useIntlayer('import-modes-card');

  return (
    <div class="flex flex-col gap-4">
      {import.meta.env.DEV && (
        <Notice tone="warning">{content.devNotice}</Notice>
      )}
      <div class="grid gap-4 lg:grid-cols-3">
        <ModePanel mode="static" dictionaryKey="import-mode-static">
          <StaticContent />
        </ModePanel>
        <ModePanel mode="dynamic" dictionaryKey="import-mode-dynamic">
          <DynamicContent />
        </ModePanel>
        <ModePanel mode="fetch" dictionaryKey="import-mode-fetch">
          <FetchContent />
        </ModePanel>
      </div>
      <OutsideComponent />
    </div>
  );
};
