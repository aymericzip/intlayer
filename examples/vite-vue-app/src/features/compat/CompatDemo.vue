<script setup lang="ts">
/**
 * Messages read through the vue-i18n API. The adapter follows the Intlayer
 * locale, so the language switch of the page translates the demo.
 */
import { ref } from 'vue';
import { useIntlayer } from 'vue-intlayer';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import Notice from '../../components/ui/Notice.vue';
import Panel from '../../components/ui/Panel.vue';
import VueI18nDemo from './VueI18nDemo.vue';

const IMPORT_CODE = "import { useI18n } from 'vue-i18n';";
const PLUGIN_CODE =
  "import { vueI18nVitePlugin } from '@intlayer/vue-i18n/plugin';\n\nplugins: [vue(), vueI18nVitePlugin()]";
const MESSAGES_FILE = 'compatDemoVueI18n.content.ts';

const STEPPER_BUTTON_CLASS_NAME =
  'size-7 cursor-pointer rounded-md font-mono text-sm text-neutral transition-colors hover:bg-foreground/10 hover:text-foreground disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent';

const content = useIntlayer('compat-card');
const count = ref(0);
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-2 text-sm">
        <span class="text-neutral"><content.libraryLabel /></span>
        <span
          class="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3 text-xs font-medium"
        >
          vue-i18n
        </span>
      </div>
      <div class="flex items-center gap-2 text-sm">
        <span class="text-neutral"><content.counter.label /></span>
        <div
          class="inline-flex items-center gap-1 rounded-lg border border-border bg-background p-1"
        >
          <button
            type="button"
            :aria-label="content.counter.decrement.value"
            :disabled="count === 0"
            :class="STEPPER_BUTTON_CLASS_NAME"
            @click="count = Math.max(0, count - 1)"
          >
            −
          </button>
          <output
            aria-live="polite"
            class="w-8 text-center font-mono tabular-nums"
          >
            {{ count }}
          </output>
          <button
            type="button"
            :aria-label="content.counter.increment.value"
            :class="STEPPER_BUTTON_CLASS_NAME"
            @click="count++"
          >
            +
          </button>
        </div>
      </div>
    </div>

    <p class="text-sm leading-relaxed text-neutral">
      <content.libraries.vueI18n />
    </p>

    <VueI18nDemo :count="count" />

    <div class="grid gap-4">
      <Panel :title="content.importTitle">
        <CodeBlock
          :code="IMPORT_CODE"
          class="wrap-break-word whitespace-pre-wrap"
        />
      </Panel>
      <Panel :title="content.pluginTitle">
        <CodeBlock
          :code="PLUGIN_CODE"
          class="wrap-break-word whitespace-pre-wrap"
        />
      </Panel>
    </div>

    <p class="text-sm leading-relaxed text-neutral">
      <code
        dir="ltr"
        class="rounded-md bg-foreground/8 px-1.5 py-0.5 font-mono text-[0.85em]"
        >{{ MESSAGES_FILE }}</code
      >
      · <content.messagesDescription />
    </p>

    <Notice><content.directImportNote /></Notice>
  </div>
</template>
