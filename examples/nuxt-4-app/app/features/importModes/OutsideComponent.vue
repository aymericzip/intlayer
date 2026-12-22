<script setup lang="ts">
/** Loads a dictionary from an event handler, for any locale. */
import {
  getIntlayer,
  getLocaleName,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { computed, ref } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import Panel from '../../components/ui/Panel.vue';
import { getVisibleLocales } from '../../components/ui/visibleLocales';

const locales = localeMap(({ locale }) => locale);

const content = useIntlayer('import-modes-card');
const { locale: currentLocale } = useLocale();
const visibleLocales = computed(
  () => getVisibleLocales(locales, currentLocale.value).visibleLocales
);
const loadedDescription = ref<string>();

/** Reads the dynamic dictionary outside any component, in `locale`. */
const loadDescription = async (locale: LocalesValues) => {
  const { description } = await getIntlayer('import-mode-dynamic', locale);

  loadedDescription.value = description;
};
</script>

<template>
  <Panel :title="content.outsideTitle">
    <p class="mb-3 text-sm text-neutral"><content.outsideDescription /></p>
    <div class="flex flex-wrap gap-2">
      <button
        v-for="locale in visibleLocales"
        :key="locale"
        type="button"
        class="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-card-hover"
        @click="loadDescription(locale)"
      >
        <content.load /> {{ getLocaleName(locale) }}
      </button>
    </div>
    <p
      v-if="loadedDescription"
      class="mt-3 rounded-lg bg-background px-4 py-3 text-sm"
    >
      {{ loadedDescription }}
    </p>
  </Panel>
</template>
