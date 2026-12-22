import { useIntlayer } from 'solid-intlayer';
import { type Component, createSignal } from 'solid-js';
import { CodeBlock } from '../../components/ui/CodeBlock';
import { InlineCode } from '../../components/ui/InlineCode';
import { Notice } from '../../components/ui/Notice';
import { Panel } from '../../components/ui/Panel';
import { I18nextDemo } from './I18nextDemo';

/** Import of the original library, as written in an app. */
const IMPORT_CODE = "import i18next from 'i18next';";

/** `vite.config.ts` of an app that keeps that import. */
const PLUGIN_CODE =
  "import { i18nextVitePlugin } from '@intlayer/i18next/plugin';\n\nplugins: [tanstackStart(), solid(), i18nextVitePlugin()]";

const STEPPER_BUTTON_CLASS_NAME =
  'size-7 cursor-pointer rounded-md font-mono text-sm text-neutral transition-colors hover:bg-foreground/10 hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

/**
 * The messages read through i18next, with its own API. Solid has no binding
 * of i18next, so i18next is the only library of the card: one tab, no
 * switch. The calls follow the Intlayer locale, so the language switch of
 * the page translates them.
 */
export const CompatDemo: Component = () => {
  const content = useIntlayer('compat-card');
  const [count, setCount] = createSignal(0);

  return (
    <div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <p class="inline-flex rounded-lg border border-border bg-background p-1">
          <span class="inline-flex h-7 items-center rounded-md bg-foreground/10 px-3 text-xs font-medium text-foreground">
            i18next
          </span>
        </p>
        <div class="flex items-center gap-2 text-sm">
          <span class="text-neutral">{content.counter.label}</span>
          <div class="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1">
            <button
              type="button"
              aria-label={content.counter.decrement.value}
              disabled={count() === 0}
              onClick={() => setCount((value) => Math.max(0, value - 1))}
              class={STEPPER_BUTTON_CLASS_NAME}
            >
              −
            </button>
            <output
              aria-live="polite"
              class="w-8 text-center font-mono tabular-nums"
            >
              {count()}
            </output>
            <button
              type="button"
              aria-label={content.counter.increment.value}
              onClick={() => setCount((value) => value + 1)}
              class={STEPPER_BUTTON_CLASS_NAME}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <p class="text-sm leading-relaxed text-neutral">{content.description}</p>

      <I18nextDemo count={count()} />

      <div class="grid gap-4">
        <Panel title={content.importTitle}>
          <CodeBlock
            code={IMPORT_CODE}
            class="wrap-break-word whitespace-pre-wrap"
          />
        </Panel>
        <Panel title={content.pluginTitle}>
          <CodeBlock
            code={PLUGIN_CODE}
            class="wrap-break-word whitespace-pre-wrap"
          />
        </Panel>
      </div>

      <p class="text-sm leading-relaxed text-neutral">
        <InlineCode>compatDemoI18next.content.ts</InlineCode> ·{' '}
        {content.messagesDescription}
      </p>

      <Notice>{content.directImportNote}</Notice>
    </div>
  );
};
