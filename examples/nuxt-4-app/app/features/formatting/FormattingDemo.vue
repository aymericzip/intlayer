<script setup lang="ts">
/** The same values formatted with each formatting API of Intlayer. */
import {
  compact,
  Intl as CachedIntl,
  currency,
  date,
  list,
  number,
  percentage,
  relativeTime,
  units,
} from 'intlayer';
import { computed, ref } from 'vue';
import { useIntlayer, useLocale } from 'vue-intlayer';
import {
  useCompact,
  useCurrency,
  useDate,
  useIntl,
  useList,
  useNumber,
  usePercentage,
  useRelativeTime,
  useUnit,
} from 'vue-intlayer/format';
import DemoRow from '../../components/ui/DemoRow.vue';
import SegmentedControl, {
  type SegmentedOption,
} from '../../components/ui/SegmentedControl.vue';
import TabPanel from '../../components/ui/TabPanel.vue';

const FORMATTING_APIS = [
  'hooks',
  'functions',
  'cachedIntl',
  'useIntl',
  'native',
] as const;

type FormattingApi = (typeof FORMATTING_APIS)[number];

type FormattingRowId =
  | 'number'
  | 'currency'
  | 'compact'
  | 'percentage'
  | 'date'
  | 'relativeTime'
  | 'unit'
  | 'list';

type FormattingRow = {
  /** Key of its label in the `formatting-card` dictionary */
  id: FormattingRowId;
  /** Code of the row, per API */
  snippets: Record<FormattingApi, string>;
  /** Output of the row, per API */
  results: Record<FormattingApi, string>;
};

const DAY_IN_MILLISECONDS = 864e5;
/**
 * Fixed date of the examples: the page is pre-rendered at build time, so a
 * clock read would differ between the HTML and the browser. Dates are
 * formatted in UTC, or the day would depend on the time zone of each side.
 */
const now = new Date('2026-12-21T10:30:00Z');
const inThreeDays = new Date(now.getTime() + 3 * DAY_IN_MILLISECONDS);
const ratio = 0.237;
const STACK = ['TypeScript', 'Vue', 'Intlayer'];

const content = useIntlayer('formatting-card');
const { locale } = useLocale();
const api = ref<FormattingApi>('hooks');
const amount = ref(1234.5);

// Each composable returns a computed formatter, which follows the locale
const formatNumber = useNumber();
const formatCurrency = useCurrency();
const formatPercentage = usePercentage();
const formatCompact = useCompact();
const formatDate = useDate();
const formatRelativeTime = useRelativeTime();
const formatUnit = useUnit();
const formatList = useList();
const intl = useIntl();

const rows = computed((): FormattingRow[] => [
  {
    id: 'number',
    snippets: {
      hooks: `useNumber().value(${amount.value})`,
      functions: `number(${amount.value}, { locale })`,
      cachedIntl: `new Intl.NumberFormat(locale).format(${amount.value})`,
      useIntl: `new intl.value.NumberFormat().format(${amount.value})`,
      native: `new globalThis.Intl.NumberFormat(locale).format(${amount.value})`,
    },
    results: {
      hooks: formatNumber.value(amount.value),
      functions: number(amount.value, { locale: locale.value }),
      cachedIntl: new CachedIntl.NumberFormat(locale.value).format(
        amount.value
      ),
      useIntl: new intl.value.NumberFormat().format(amount.value),
      native: new globalThis.Intl.NumberFormat(locale.value).format(
        amount.value
      ),
    },
  },
  {
    id: 'currency',
    snippets: {
      hooks: `useCurrency().value(${amount.value}, { currency: 'EUR' })`,
      functions: `currency(${amount.value}, { locale, currency: 'EUR' })`,
      cachedIntl: `new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' })`,
      useIntl: `new intl.value.NumberFormat({ style: 'currency', currency: 'EUR' })`,
      native: `new globalThis.Intl.NumberFormat(locale, { style: 'currency', … })`,
    },
    results: {
      hooks: formatCurrency.value(amount.value, { currency: 'EUR' }),
      functions: currency(amount.value, {
        locale: locale.value,
        currency: 'EUR',
      }),
      cachedIntl: new CachedIntl.NumberFormat(locale.value, {
        style: 'currency',
        currency: 'EUR',
      }).format(amount.value),
      useIntl: new intl.value.NumberFormat({
        style: 'currency',
        currency: 'EUR',
      }).format(amount.value),
      native: new globalThis.Intl.NumberFormat(locale.value, {
        style: 'currency',
        currency: 'EUR',
      }).format(amount.value),
    },
  },
  {
    id: 'compact',
    snippets: {
      hooks: `useCompact().value(${amount.value * 1000})`,
      functions: `compact(${amount.value * 1000}, { locale })`,
      cachedIntl: `new Intl.NumberFormat(locale, { notation: 'compact' })`,
      useIntl: `new intl.value.NumberFormat({ notation: 'compact' })`,
      native: `new globalThis.Intl.NumberFormat(locale, { notation: 'compact' })`,
    },
    results: {
      hooks: formatCompact.value(amount.value * 1000),
      functions: compact(amount.value * 1000, { locale: locale.value }),
      cachedIntl: new CachedIntl.NumberFormat(locale.value, {
        notation: 'compact',
      }).format(amount.value * 1000),
      useIntl: new intl.value.NumberFormat({ notation: 'compact' }).format(
        amount.value * 1000
      ),
      native: new globalThis.Intl.NumberFormat(locale.value, {
        notation: 'compact',
      }).format(amount.value * 1000),
    },
  },
  {
    id: 'percentage',
    snippets: {
      hooks: `usePercentage().value(${ratio})`,
      functions: `percentage(${ratio}, { locale })`,
      cachedIntl: `new Intl.NumberFormat(locale, { style: 'percent' })`,
      useIntl: `new intl.value.NumberFormat({ style: 'percent' })`,
      native: `new globalThis.Intl.NumberFormat(locale, { style: 'percent' })`,
    },
    results: {
      hooks: formatPercentage.value(ratio),
      functions: percentage(ratio, { locale: locale.value }),
      cachedIntl: new CachedIntl.NumberFormat(locale.value, {
        style: 'percent',
      }).format(ratio),
      useIntl: new intl.value.NumberFormat({ style: 'percent' }).format(ratio),
      native: new globalThis.Intl.NumberFormat(locale.value, {
        style: 'percent',
      }).format(ratio),
    },
  },
  {
    id: 'date',
    snippets: {
      hooks: "useDate().value(now, { dateStyle: 'full', timeZone: 'UTC' })",
      functions: "date(now, { locale, dateStyle: 'full', timeZone: 'UTC' })",
      cachedIntl:
        "new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })",
      useIntl:
        "new intl.value.DateTimeFormat({ dateStyle: 'full', timeZone: 'UTC' })",
      native:
        "new globalThis.Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })",
    },
    results: {
      hooks: formatDate.value(now, { dateStyle: 'full', timeZone: 'UTC' }),
      functions: date(now, {
        locale: locale.value,
        dateStyle: 'full',
        timeZone: 'UTC',
      }),
      cachedIntl: new CachedIntl.DateTimeFormat(locale.value, {
        dateStyle: 'full',
        timeZone: 'UTC',
      }).format(now),
      useIntl: new intl.value.DateTimeFormat({
        dateStyle: 'full',
        timeZone: 'UTC',
      }).format(now),
      native: new globalThis.Intl.DateTimeFormat(locale.value, {
        dateStyle: 'full',
        timeZone: 'UTC',
      }).format(now),
    },
  },
  {
    id: 'relativeTime',
    snippets: {
      hooks: "useRelativeTime().value(now, inThreeDays, { unit: 'day' })",
      functions: "relativeTime(now, inThreeDays, { locale, unit: 'day' })",
      cachedIntl: "new Intl.RelativeTimeFormat(locale).format(3, 'day')",
      useIntl: "new intl.value.RelativeTimeFormat().format(3, 'day')",
      native: "new globalThis.Intl.RelativeTimeFormat(locale).format(3, 'day')",
    },
    results: {
      hooks: formatRelativeTime.value(now, inThreeDays, { unit: 'day' }),
      functions: relativeTime(now, inThreeDays, {
        locale: locale.value,
        unit: 'day',
      }),
      cachedIntl: new CachedIntl.RelativeTimeFormat(locale.value).format(
        3,
        'day'
      ),
      useIntl: new intl.value.RelativeTimeFormat().format(3, 'day'),
      native: new globalThis.Intl.RelativeTimeFormat(locale.value).format(
        3,
        'day'
      ),
    },
  },
  {
    id: 'unit',
    snippets: {
      hooks:
        "useUnit().value(42, { unit: 'kilometer-per-hour', unitDisplay: 'long' })",
      functions: "units(42, { locale, unit: 'kilometer-per-hour', … })",
      cachedIntl: "new Intl.NumberFormat(locale, { style: 'unit', unit: … })",
      useIntl: "new intl.value.NumberFormat({ style: 'unit', unit: … })",
      native: "new globalThis.Intl.NumberFormat(locale, { style: 'unit', … })",
    },
    results: {
      hooks: formatUnit.value(42, {
        unit: 'kilometer-per-hour',
        unitDisplay: 'long',
      }),
      functions: units(42, {
        locale: locale.value,
        unit: 'kilometer-per-hour',
        unitDisplay: 'long',
      }),
      cachedIntl: new CachedIntl.NumberFormat(locale.value, {
        style: 'unit',
        unit: 'kilometer-per-hour',
        unitDisplay: 'long',
      }).format(42),
      useIntl: new intl.value.NumberFormat({
        style: 'unit',
        unit: 'kilometer-per-hour',
        unitDisplay: 'long',
      }).format(42),
      native: new globalThis.Intl.NumberFormat(locale.value, {
        style: 'unit',
        unit: 'kilometer-per-hour',
        unitDisplay: 'long',
      }).format(42),
    },
  },
  {
    id: 'list',
    snippets: {
      hooks: 'useList().value(stack)',
      functions: 'list(stack, { locale })',
      cachedIntl: 'new Intl.ListFormat(locale).format(stack)',
      useIntl: 'new intl.value.ListFormat().format(stack)',
      native: 'new globalThis.Intl.ListFormat(locale).format(stack)',
    },
    results: {
      hooks: formatList.value(STACK),
      functions: list(STACK, { locale: locale.value }),
      cachedIntl: new CachedIntl.ListFormat(locale.value).format(STACK),
      useIntl: new intl.value.ListFormat().format(STACK),
      native: new globalThis.Intl.ListFormat(locale.value).format(STACK),
    },
  },
]);

// Rebuilt on a locale switch: the labels are the nodes of the new locale
const apiOptions = computed((): SegmentedOption<FormattingApi>[] =>
  FORMATTING_APIS.map((formattingApi) => ({
    value: formattingApi,
    label: content.apis[formattingApi].label,
  }))
);

const updateAmount = (event: Event) => {
  amount.value = Number((event.target as HTMLInputElement).value);
};
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <SegmentedControl
        v-model="api"
        :label="content.apiLabel.value"
        :options="apiOptions"
      />
      <label class="flex items-center gap-2 text-sm">
        <span class="text-neutral"><content.amountLabel /></span>
        <input
          type="number"
          :value="amount"
          step="0.5"
          class="w-32 rounded-lg border border-border bg-background px-3 py-1.5 font-mono outline-none focus:border-accent"
          @input="updateAmount"
        />
      </label>
    </div>

    <TabPanel
      v-for="formattingApi in FORMATTING_APIS"
      :key="formattingApi"
      :is-active="formattingApi === api"
      class="flex flex-col gap-5"
    >
      <p class="text-sm leading-relaxed text-neutral">
        <component :is="content.apis[formattingApi].description" />
      </p>

      <div>
        <DemoRow
          v-for="row in rows"
          :key="row.id"
          :api="content.rows[row.id]"
          :call="row.snippets[formattingApi]"
        >
          <span class="font-medium">{{ row.results[formattingApi] }}</span>
        </DemoRow>
      </div>
    </TabPanel>
  </div>
</template>
