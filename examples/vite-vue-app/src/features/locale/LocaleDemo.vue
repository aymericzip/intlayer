<script setup lang="ts">
/** Reads the current locale, switches it, and lists the localized URLs. */
import {
  getHTMLTextDir,
  getLocaleLang,
  getLocaleName,
  getMultilingualUrls,
  localeMap,
} from 'intlayer';
import { computed, watch } from 'vue';
import { getLocaleInStorage, useIntlayer } from 'vue-intlayer';
import { useLocaleSwitch } from '../../components/layout/useLocaleSwitch';
import { cn } from '../../components/ui/cn';
import CodeBlock from '../../components/ui/CodeBlock.vue';
import Panel from '../../components/ui/Panel.vue';
import { useBrowserValue } from '../../components/ui/useBrowserValue';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import LocaleFact from './LocaleFact.vue';

const content = useIntlayer('locale-card');
const { locale, setLocale } = useLocaleSwitch();
// The pre-rendered HTML has no storage: read once mounted, then after each
// switch (`setLocale` stores the locale before it changes)
const storedLocale = useBrowserValue(
  getLocaleInStorage,
  undefined,
  (onChange) => watch(locale, onChange, { flush: 'post' })
);
// Path of the page without its locale prefix: the alternates are built from it
const multilingualUrls = getMultilingualUrls('/');
const listedLocales = computed(() =>
  getVisibleLocales(
    localeMap(({ locale: urlLocale }) => urlLocale),
    locale.value
  )
);
const alternateLinks = computed(() => {
  const { visibleLocales, hiddenCount } = listedLocales.value;

  return [
    ...visibleLocales.map(
      (urlLocale) =>
        `<link rel="alternate" hreflang="${urlLocale}" href="${multilingualUrls[urlLocale]}" />`
    ),
    ...(hiddenCount > 0 ? [`<!-- + ${hiddenCount} locales -->`] : []),
  ].join('\n');
});
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <Panel :title="content.currentLocaleTitle">
      <dl>
        <LocaleFact>
          <template #label><content.facts.locale /></template>
          {{ locale }}
        </LocaleFact>
        <LocaleFact>
          <template #label><content.facts.ownName /></template>
          {{ getLocaleName(locale) }}
        </LocaleFact>
        <LocaleFact>
          <template #label><content.facts.htmlLang /></template>
          {{ getLocaleLang(locale) }}
        </LocaleFact>
        <LocaleFact>
          <template #label><content.facts.direction /></template>
          {{ getHTMLTextDir(locale) }}
        </LocaleFact>
        <LocaleFact>
          <template #label><content.facts.stored /></template>
          <template v-if="storedLocale">{{ storedLocale }}</template>
          <content.nothingStored v-else />
        </LocaleFact>
      </dl>
    </Panel>

    <div class="grid gap-4">
      <Panel :title="content.switchTitle">
        <p class="mb-3 text-sm text-neutral">
          <content.switchDescription />
        </p>
        <!-- The first locales and the current one: the header lists them all -->
        <div class="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
          <button
            v-for="optionLocale in listedLocales.visibleLocales"
            :key="optionLocale"
            type="button"
            :lang="optionLocale"
            :class="
              cn(
                'cursor-pointer rounded-lg border px-3 py-2 text-start transition-colors',
                optionLocale === locale
                  ? 'border-accent bg-accent/10'
                  : 'border-border hover:bg-card-hover'
              )
            "
            @click="setLocale(optionLocale)"
          >
            <span class="block font-mono text-xs text-neutral">
              {{ optionLocale }}
            </span>
            <span class="block truncate text-sm">
              {{ getLocaleName(optionLocale) }}
            </span>
          </button>
        </div>
      </Panel>

      <Panel :title="content.urlsTitle">
        <p class="mb-3 text-sm text-neutral"><content.urlsDescription /></p>
        <CodeBlock
          language="html"
          :code="alternateLinks"
          class="leading-6 wrap-break-word whitespace-pre-wrap"
        />
      </Panel>
    </div>
  </div>
</template>
