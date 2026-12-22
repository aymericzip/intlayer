import { useIntlayer, useLocale } from 'vanilla-intlayer';
import { codeBlock } from '../../components/ui/codeBlock';
import { demoRow } from '../../components/ui/demoRow';
import { defineAction, defineRegion } from '../../components/ui/dom';
import { html, type SafeHtml } from '../../components/ui/html';
import { inlineCode } from '../../components/ui/inlineCode';
import { notice } from '../../components/ui/notice';
import { panel } from '../../components/ui/panel';
import i18next, { COMPAT_NAMESPACE, followLocale } from './i18n';
import { splitTaggedText } from './richText';

/** Import of the original library and the locale switch, as in an app. */
const IMPORT_CODE = `import i18next from 'i18next';

// From the language switcher of the app
await i18next.changeLanguage(locale);

const t = i18next.getFixedT(null, '${COMPAT_NAMESPACE}');`;

/** `vite.config.ts` of an app that keeps the `i18next` import. */
const PLUGIN_CODE = `import { i18nextVitePlugin } from '@intlayer/i18next/plugin';

plugins: [i18nextVitePlugin()]`;

const STEPPER_BUTTON_CLASS_NAME =
  'size-7 cursor-pointer rounded-md font-mono text-sm text-neutral transition-colors hover:bg-foreground/10 hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

/** Number of clicks, shared by the counter and the plural. */
let count = 0;

/** `t()` of the demo namespace, once i18next is on the locale of the page. */
const getTranslator = () => {
  followLocale(useLocale().locale);

  return i18next.getFixedT(null, COMPAT_NAMESPACE);
};

/** The messages read with `t()`, in the language of i18next. */
const rowsRegion = defineRegion('compat-rows', () => {
  const { rows } = useIntlayer('compat-card');
  const t = getTranslator();

  return html`${[
    demoRow({
      api: rows.interpolation,
      call: "t('greeting', { name: 'Ada' })",
      result: t('greeting', { name: 'Ada' }),
    }),
    demoRow({
      api: rows.plural,
      call: "t('clicks', { count })",
      result: t('clicks', { count }),
    }),
    demoRow({
      api: rows.nesting,
      call: "t('poweredBy') // '… $t(brand)'",
      result: t('poweredBy'),
    }),
    demoRow({
      api: rows.richText,
      call: "t('rich') // '… <bold>Intlayer</bold> …'",
      result: splitTaggedText(t('rich')).map(({ text, tag }) =>
        tag ? html`<strong class="font-semibold">${text}</strong>` : text
      ),
    }),
  ]}`;
});

/** Moves the counter to `nextCount`, then renders the messages again. */
const setCount = (nextCount: number): void => {
  count = Math.max(0, nextCount);

  const counter = document.querySelector<HTMLElement>('[data-compat-counter]');
  const output = counter?.querySelector('output');
  const decrement = counter?.querySelector<HTMLButtonElement>(
    'button[data-step="-1"]'
  );

  if (output) output.textContent = String(count);
  if (decrement) decrement.disabled = count === 0;

  rowsRegion.refresh();
};

const STEP_ACTION = defineAction('compat:step', (button) =>
  setCount(count + Number(button.dataset.step))
);

/**
 * i18next code, unchanged: `getFixedT()` and `t()`, with the i18next message
 * syntax. The namespace is the key of the dictionary, and i18next follows the
 * locale of the page through `changeLanguage`.
 */
export const renderCompatDemo = (): SafeHtml => {
  const content = useIntlayer('compat-card');

  return html`<div class="flex flex-col gap-5">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <p class="max-w-2xl text-sm leading-relaxed text-neutral">
        ${content.description}
      </p>
      <div class="flex items-center gap-2 text-sm">
        <span class="text-neutral">${content.counter.label}</span>
        <div
          data-compat-counter
          class="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1"
        >
          <button
            type="button"
            data-click="${STEP_ACTION}"
            data-step="-1"
            aria-label="${content.counter.decrement}"
            ${count === 0 ? html` disabled` : ''}
            class="${STEPPER_BUTTON_CLASS_NAME}"
          >
            −
          </button>
          <output
            aria-live="polite"
            class="w-8 text-center font-mono tabular-nums"
            >${count}</output
          >
          <button
            type="button"
            data-click="${STEP_ACTION}"
            data-step="1"
            aria-label="${content.counter.increment}"
            class="${STEPPER_BUTTON_CLASS_NAME}"
          >
            +
          </button>
        </div>
      </div>
    </div>

    ${rowsRegion.render()}

    <div class="grid gap-4">
      ${panel({
        title: content.importTitle,
        content: codeBlock({
          code: IMPORT_CODE,
          className: 'wrap-break-word whitespace-pre-wrap',
        }),
      })}
      ${panel({
        title: content.pluginTitle,
        content: codeBlock({
          code: PLUGIN_CODE,
          className: 'wrap-break-word whitespace-pre-wrap',
        }),
      })}
    </div>

    <p class="text-sm leading-relaxed text-neutral">
      ${inlineCode('compatDemoI18next.content.ts')} ·
      ${content.messagesDescription}
    </p>

    ${notice(content.directImportNote)}
  </div>`;
};
