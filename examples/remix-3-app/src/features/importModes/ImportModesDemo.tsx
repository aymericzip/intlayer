import {
  getIntlayer,
  getLocaleName,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import type { Handle, RemixNode } from 'remix/component';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';
import { LocaleLoader } from './public/LocaleLoader';

const ModePanel =
  (handle: Handle<{ mode: string; children?: RemixNode }>) => () => {
    const { requests, noRequest } = useIntlayer('import-modes-card');

    return (
      <Panel
        title={
          <CodeBlock
            inline
            language="typescript"
            code={`importMode: '${handle.props.mode}'`}
          />
        }
      >
        {handle.props.children}
        <div class="mt-4 border-t border-border pt-3">
          <div class="mb-1.5 text-xs text-neutral">{requests}</div>
          <div class="text-xs text-neutral">{noRequest}</div>
        </div>
      </Panel>
    );
  };

/** Loads a dictionary on the server, for any locale, from a frame route. */
const OutsideComponent = (_handle: Handle) => () => {
  const content = useIntlayer('import-modes-card');
  const { locale: currentLocale } = useLocale();
  const { visibleLocales } = getVisibleLocales(
    localeMap(({ locale }) => locale),
    currentLocale
  );

  return (
    <Panel title={content.outsideTitle}>
      <p class="mb-3 text-sm text-neutral">{content.outsideDescription}</p>
      <LocaleLoader
        loadUrl={getDemoFrameUrl(routes.demos.importModes.href())}
        loadingLabel={content.loading}
        locales={visibleLocales.map((locale) => ({
          locale,
          label: `${content.load} ${getLocaleName(locale)}`,
        }))}
      />
    </Panel>
  );
};

/** The three import modes side by side. */
export const ImportModesDemo = (_handle: Handle) => () => {
  const { devNotice } = useIntlayer('import-modes-card');

  return (
    <div class="flex flex-col gap-4">
      <Notice>{devNotice}</Notice>
      <div class="grid gap-4 lg:grid-cols-3">
        {/* `useIntlayer` is the same call in every mode: only the read differs */}
        <ModePanel mode="static">
          <p class="text-sm">{useIntlayer('import-mode-static').description}</p>
        </ModePanel>
        <ModePanel mode="dynamic">
          <p class="text-sm">
            {useIntlayer('import-mode-dynamic').description}
          </p>
        </ModePanel>
        <ModePanel mode="fetch">
          <p class="text-sm">{useIntlayer('import-mode-fetch').description}</p>
        </ModePanel>
      </div>
      <OutsideComponent />
    </div>
  );
};

/** Output of the frame route: the dictionary of one locale, awaited. */
export const loadDynamicDescription = async (
  locale: LocalesValues
): Promise<string> =>
  (await getIntlayer('import-mode-dynamic', locale)).description;
