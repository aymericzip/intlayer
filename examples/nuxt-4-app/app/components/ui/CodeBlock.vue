<script setup lang="ts">
/**
 * Code highlighted with Shiki, in the light and dark GitHub themes. The code
 * is in the HTML from the first render, highlighted or not: Shiki only runs
 * once the block has been on screen. `class` falls through to the `<pre>`
 * (or the `<code>` when `inline`). Code reads left to right (`dir="ltr"`),
 * on Arabic and Hebrew pages too.
 */
import { computed, onMounted, onUnmounted, ref, watchEffect } from 'vue';
import {
  getHangingIndentStyle,
  loadHighlighting,
  readTokens,
  toCodeLines,
  toPlainLines,
} from './codeLines';
import type { CodeLanguage } from './highlighter';

const props = withDefaults(
  defineProps<{
    code: string;
    language?: CodeLanguage;
    /** Renders a `<code>` inside text instead of a `<pre>` block. */
    inline?: boolean;
    /** Classes of one line, such as a highlight on the current locale. */
    getLineClassName?: (lineIndex: number) => string | undefined;
    /** Indents wrapped lines under their first line. Off for editors. */
    hasHangingIndent?: boolean;
    ariaHidden?: boolean;
  }>(),
  {
    language: 'typescript',
    inline: false,
    getLineClassName: undefined,
    hasHangingIndent: true,
    ariaHidden: false,
  }
);

const elementRef = ref<HTMLElement>();
const hasBeenVisible = ref(false);
/** Bumped when a grammar finishes loading, to read the tokens again. */
const loadedGrammarCount = ref(0);

let observer: IntersectionObserver | undefined;

// Hidden elements, such as an inactive tab, never intersect: they are
// highlighted once shown
onMounted(() => {
  if (!elementRef.value) return;

  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;

      hasBeenVisible.value = true;
      observer?.disconnect();
    },
    { rootMargin: '400px' }
  );
  observer.observe(elementRef.value);
});

onUnmounted(() => observer?.disconnect());

const highlightedLines = computed(() => {
  void loadedGrammarCount.value;

  return hasBeenVisible.value
    ? readTokens(props.code, props.language)
    : undefined;
});

watchEffect((onCleanup) => {
  if (!hasBeenVisible.value || highlightedLines.value) return;

  let isCurrent = true;
  onCleanup(() => {
    isCurrent = false;
  });

  // The highlighter and each grammar are separate chunks
  loadHighlighting(props.language)
    .then(() => {
      if (isCurrent) loadedGrammarCount.value += 1;
    })
    .catch(() => {
      // Leave the code plain if a grammar fails to load
    });
});

const lines = computed(() =>
  toCodeLines(highlightedLines.value ?? toPlainLines(props.code))
);
</script>

<template>
  <code
    v-if="inline"
    ref="elementRef"
    dir="ltr"
    :aria-hidden="ariaHidden || undefined"
    class="font-mono"
    ><span v-for="line in lines" :key="line.startOffset"
      >{{ line.startOffset > 0 ? '\n' : ''
      }}<span
        v-for="token in line.tokens"
        :key="token.offset"
        class="code-token"
        :style="token.htmlStyle"
        >{{ token.content }}</span
      ></span
    ></code
  >
  <pre
    v-else
    ref="elementRef"
    dir="ltr"
    :aria-hidden="ariaHidden || undefined"
    class="font-mono text-xs"
  ><code><span
    v-for="(line, lineIndex) in lines"
    :key="line.startOffset"
    :class="['block', getLineClassName?.(lineIndex)]"
  ><span
    class="block min-h-[1lh]"
    :style="hasHangingIndent ? getHangingIndentStyle(line.tokens) : undefined"
  ><span
    v-for="token in line.tokens"
    :key="token.offset"
    class="code-token"
    :style="token.htmlStyle"
  >{{ token.content }}</span></span></span></code></pre>
</template>
