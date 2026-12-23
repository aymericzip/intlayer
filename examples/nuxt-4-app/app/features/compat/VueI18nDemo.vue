<script setup lang="ts">
/**
 * vue-i18n code, unchanged: `useI18n()` and `<i18n-t>`. The namespace is the
 * key of the dictionary, and the locale is Intlayer's.
 */
import { I18nT, useI18n } from '@intlayer/vue-i18n';
import { useIntlayer } from 'vue-intlayer';
import DemoRow from '../../components/ui/DemoRow.vue';
import { pluralRules } from './pluralRules';

defineProps<{ count: number }>();

const content = useIntlayer('compat-card');
const { t } = useI18n({ namespace: 'compat-demo-vue-i18n', pluralRules });

const RICH_TEXT_CALL = `<i18n-t keypath="rich" tag="span">
  <template #product><strong>Intlayer</strong></template>
</i18n-t>`;
</script>

<template>
  <div>
    <DemoRow
      :api="content.rows.interpolation"
      call="t('greeting', { name: 'Ada' })"
    >
      {{ t('greeting', { name: 'Ada' }) }}
    </DemoRow>
    <DemoRow :api="content.rows.plural" call="t('clicks', count)">
      {{ t('clicks', count) }}
    </DemoRow>
    <DemoRow :api="content.rows.richText" :call="RICH_TEXT_CALL">
      <I18nT keypath="rich" tag="span">
        <template #product
          ><strong class="font-semibold">Intlayer</strong></template
        >
      </I18nT>
    </DemoRow>
  </div>
</template>
