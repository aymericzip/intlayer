import { html, isServer, type TemplateResult } from 'lit';
import { useIntlayer, useLocale } from 'lit-intlayer';
import { customElement, state } from 'lit/decorators.js';
import '../../components/ui/CodeBlock';
import { demoRow } from '../../components/ui/DemoRow';
import { inlineCode } from '../../components/ui/InlineCode';
import { notice } from '../../components/ui/Notice';
import { panel } from '../../components/ui/Panel';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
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

/** A code block that wraps instead of overflowing at 390px. */
const wrappedCode = (code: string): TemplateResult =>
  html`<code-block
    .code=${code}
    blockClass="wrap-break-word whitespace-pre-wrap"
  ></code-block>`;

/**
 * i18next code, unchanged: `getFixedT()` and `t()`, with the i18next message
 * syntax. The namespace is the key of the dictionary, and i18next follows the
 * locale of the page through `changeLanguage`.
 */
@customElement('compat-demo')
export class CompatDemo extends ShowcaseElement {
  private readonly content = useIntlayer('compat-card').observe(this);

  /** Renders the element again on a locale switch. */
  private readonly locale = useLocale(this);

  @state() private count = 0;

  /** Clears the pre-rendered markup shown until this chunk loaded (`App.ts`). */
  protected override createRenderRoot(): HTMLElement {
    if (!isServer) this.replaceChildren();

    return this;
  }

  /** `t()` of the demo namespace, once i18next is on the locale of the page. */
  private getTranslator() {
    followLocale(this.locale.locale);

    return i18next.getFixedT(null, COMPAT_NAMESPACE);
  }

  protected override render(): TemplateResult {
    const { content, count } = this;
    const { rows, counter } = content;
    const t = this.getTranslator();

    return html`<div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <p class="max-w-2xl text-sm leading-relaxed text-neutral">
          ${content.description}
        </p>
        <div class="flex items-center gap-2 text-sm">
          <span class="text-neutral">${counter.label}</span>
          <div
            class="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1"
          >
            <button
              type="button"
              aria-label=${counter.decrement.value}
              ?disabled=${count === 0}
              @click=${() => {
                this.count = Math.max(0, count - 1);
              }}
              class=${STEPPER_BUTTON_CLASS_NAME}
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
              aria-label=${counter.increment.value}
              @click=${() => {
                this.count = count + 1;
              }}
              class=${STEPPER_BUTTON_CLASS_NAME}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div>
        ${demoRow(
          {
            api: rows.interpolation,
            call: "t('greeting', { name: 'Ada' })",
          },
          t('greeting', { name: 'Ada' })
        )}
        ${demoRow(
          { api: rows.plural, call: "t('clicks', { count })" },
          t('clicks', { count })
        )}
        ${demoRow(
          { api: rows.nesting, call: "t('poweredBy') // '… $t(brand)'" },
          t('poweredBy')
        )}
        ${demoRow(
          {
            api: rows.richText,
            call: "t('rich') // '… <bold>Intlayer</bold> …'",
          },
          splitTaggedText(t('rich')).map(({ text, tag }) =>
            tag ? html`<strong class="font-semibold">${text}</strong>` : text
          )
        )}
      </div>

      <div class="grid gap-4">
        ${panel({ title: content.importTitle }, wrappedCode(IMPORT_CODE))}
        ${panel({ title: content.pluginTitle }, wrappedCode(PLUGIN_CODE))}
      </div>

      <p class="text-sm leading-relaxed text-neutral">
        ${inlineCode('compatDemoI18next.content.ts')} ·
        ${content.messagesDescription}
      </p>

      ${notice('info', content.directImportNote)}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'compat-demo': CompatDemo;
  }
}
