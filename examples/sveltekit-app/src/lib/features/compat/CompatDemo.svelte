<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { useIntlayer } from 'svelte-intlayer';
import CodeBlock from '../../components/ui/CodeBlock.svelte';
import Notice from '../../components/ui/Notice.svelte';
import Panel from '../../components/ui/Panel.svelte';
import SvelteI18nDemo from './SvelteI18nDemo.svelte';

/** Import of the original library, as written in an app. */
const IMPORT_CODE = "import { _, locale } from 'svelte-i18n';";
/** `vite.config.ts` of an app that keeps that import. */
const PLUGIN_CODE =
  "import { svelteI18nVitePlugin } from '@intlayer/svelte-i18n/plugin';\n\nplugins: [svelteI18nVitePlugin(), sveltekit()]";
/** Content file holding the messages. */
const MESSAGES_FILE = 'compatDemo.content.ts';
const STEPPER_BUTTON_CLASS_NAME =
  'size-7 cursor-pointer rounded-md font-mono text-sm text-neutral transition-colors hover:bg-foreground/10 hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

/**
 * The messages read through svelte-i18n, with its own API. The adapter
 * follows the Intlayer locale, so the language switch of the page translates
 * the card.
 */
const content = useIntlayer('compat-card');
let count = $state(0);
</script>

<div class="flex flex-col gap-5">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <p class="max-w-xl text-sm leading-relaxed text-neutral">
      <ContentNode node={$content.description} />
    </p>
    <div class="flex items-center gap-2 text-sm">
      <span class="text-neutral"><ContentNode node={$content.counter.label} /></span>
      <div class="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1">
        <button
          type="button"
          aria-label={$content.counter.decrement.value}
          disabled={count === 0}
          onclick={() => (count = Math.max(0, count - 1))}
          class={STEPPER_BUTTON_CLASS_NAME}
        >
          −
        </button>
        <output aria-live="polite" class="w-8 text-center font-mono tabular-nums">
          {count}
        </output>
        <button
          type="button"
          aria-label={$content.counter.increment.value}
          onclick={() => (count = count + 1)}
          class={STEPPER_BUTTON_CLASS_NAME}
        >
          +
        </button>
      </div>
    </div>
  </div>

  <SvelteI18nDemo {count} />

  <div class="grid gap-4">
    <Panel title={$content.importTitle}>
      <CodeBlock code={IMPORT_CODE} class="wrap-break-word whitespace-pre-wrap" />
    </Panel>
    <Panel title={$content.pluginTitle}>
      <CodeBlock code={PLUGIN_CODE} class="wrap-break-word whitespace-pre-wrap" />
    </Panel>
  </div>

  <p class="text-sm leading-relaxed text-neutral">
    <CodeBlock inline class="text-xs" code={MESSAGES_FILE} /> ·
    <ContentNode node={$content.messagesDescription} />
  </p>

  <Notice><ContentNode node={$content.directImportNote} /></Notice>
</div>
