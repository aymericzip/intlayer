import { useIntlayer } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { InlineCode } from '../../components/ui/InlineCode';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { routes } from '../../routes';
import { getDemoFrameUrl } from '../../utils/demoFrameUrl';
import { COMPAT_NAMESPACE } from './i18n';
import { CompatPlayground } from './public/CompatPlayground';

/** Import of the original library, in a server render of a request. */
const IMPORT_CODE = `import i18next from 'i18next';

// The locale of the request, read by remix-intlayer
const t = i18next.getFixedT(locale, '${COMPAT_NAMESPACE}');`;

/** `package.json` of an app that keeps the `i18next` import. */
const ALIAS_CODE = `"dependencies": {
  "i18next": "npm:@intlayer/i18next"
}`;

const PANEL_CODE_CLASS_NAME = 'wrap-break-word whitespace-pre-wrap';

/** The counter in the browser, the i18next messages on the server. */
export const CompatDemo = (_handle: Handle) => () => {
  const content = useIntlayer('compat-card');

  return (
    <div class="flex flex-col gap-5">
      <CompatPlayground
        rowsUrl={getDemoFrameUrl(routes.demos.compat.href())}
        description={content.description}
        labels={{
          counter: content.counter.label,
          decrement: content.counter.decrement,
          increment: content.counter.increment,
        }}
      />

      <div class="grid gap-4">
        <Panel title={content.importTitle}>
          <CodeBlock code={IMPORT_CODE} class={PANEL_CODE_CLASS_NAME} />
        </Panel>
        <Panel title={content.pluginTitle}>
          <CodeBlock code={ALIAS_CODE} class={PANEL_CODE_CLASS_NAME} />
        </Panel>
      </div>

      <p class="text-sm leading-relaxed text-neutral">
        <InlineCode code="compatDemoI18next.content.ts" /> ·{' '}
        {content.messagesDescription}
      </p>

      <Notice>{content.directImportNote}</Notice>
    </div>
  );
};
