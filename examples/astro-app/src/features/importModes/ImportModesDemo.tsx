import { getIntlayer, getLocaleName, localeMap } from 'intlayer';
import { type FC, type ReactNode, Suspense, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import {
  IntlayerIsland,
  type IslandProps,
} from '../../components/islands/IntlayerIsland';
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

const RequestList: FC<{ dictionaryKey: ModeDictionaryKey }> = ({
  dictionaryKey,
}) => {
  const { requests, noRequest } = useIntlayer('import-modes-card');
  const requestPaths = useDictionaryRequests(REQUEST_MATCHERS[dictionaryKey]);

  return (
    <div className="mt-4 border-t border-border pt-3">
      <div className="mb-1.5 text-xs text-neutral">{requests}</div>
      {requestPaths.length === 0 ? (
        <div className="text-xs text-neutral">{noRequest}</div>
      ) : (
        <ul className="space-y-1 font-mono text-xs">
          {requestPaths.map((path) => (
            <li key={path} className="wrap-break-word">
              GET {path}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const ModePanel: FC<{
  mode: string;
  dictionaryKey: ModeDictionaryKey;
  children: ReactNode;
}> = ({ mode, dictionaryKey, children }) => {
  const { loading } = useIntlayer('import-modes-card');

  return (
    <Panel
      title={
        <CodeBlock
          inline
          language="typescript"
          code={`importMode: '${mode}'`}
        />
      }
    >
      <Suspense fallback={<p className="text-sm text-neutral">{loading}</p>}>
        {children}
      </Suspense>
      <RequestList dictionaryKey={dictionaryKey} />
    </Panel>
  );
};

/** `useIntlayer` is the same call in every mode: only the build differs. */
const StaticContent: FC = () => (
  <p className="text-sm">{useIntlayer('import-mode-static').description}</p>
);

const DynamicContent: FC = () => (
  <p className="text-sm">{useIntlayer('import-mode-dynamic').description}</p>
);

const FetchContent: FC = () => (
  <p className="text-sm">{useIntlayer('import-mode-fetch').description}</p>
);

/** Loads a dictionary from an event handler, for any locale. */
const OutsideComponent: FC = () => {
  const content = useIntlayer('import-modes-card');
  const { locale: currentLocale } = useLocale();
  const { visibleLocales } = getVisibleLocales(
    localeMap(({ locale }) => locale),
    currentLocale
  );
  const [loadedDescription, setLoadedDescription] = useState<string>();

  return (
    <Panel title={content.outsideTitle}>
      <p className="mb-3 text-sm text-neutral">{content.outsideDescription}</p>
      <div className="flex flex-wrap gap-2">
        {visibleLocales.map((locale) => (
          <button
            key={locale}
            type="button"
            onClick={async () => {
              const { description } = await getIntlayer(
                'import-mode-dynamic',
                locale
              );
              setLoadedDescription(description);
            }}
            className="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-card-hover"
          >
            {content.load} {getLocaleName(locale)}
          </button>
        ))}
      </div>
      {loadedDescription && (
        <p className="mt-3 rounded-lg bg-background px-4 py-3 text-sm">
          {loadedDescription}
        </p>
      )}
    </Panel>
  );
};

/** The three import modes side by side, with the requests each one makes. */
const ImportModesDemoContent: FC = () => {
  const { devNotice } = useIntlayer('import-modes-card');

  return (
    <div className="flex flex-col gap-4">
      {import.meta.env.DEV && <Notice tone="warning">{devNotice}</Notice>}
      <div className="grid gap-4 lg:grid-cols-3">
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

/** Island of the card: rendered by Astro at build time, hydrated in the browser. */
export const ImportModesDemo: FC<IslandProps> = ({ locale }) => (
  <IntlayerIsland locale={locale}>
    <ImportModesDemoContent />
  </IntlayerIsland>
);
