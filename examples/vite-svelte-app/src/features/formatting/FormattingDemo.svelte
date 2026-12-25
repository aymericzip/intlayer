<script lang="ts">
import ContentNode from '../../components/ui/ContentNode.svelte';
import { compact } from 'intlayer';
import { Intl as CachedIntl } from 'intlayer';
import { currency } from 'intlayer';
import { date } from 'intlayer';
import { list } from 'intlayer';
import { number } from 'intlayer';
import { percentage } from 'intlayer';
import { relativeTime } from 'intlayer';
import { units } from 'intlayer';
import { useIntlayer } from 'svelte-intlayer';
import { useLocale } from 'svelte-intlayer';
import { useCompact } from 'svelte-intlayer/format';
import { useCurrency } from 'svelte-intlayer/format';
import { useDate } from 'svelte-intlayer/format';
import { useIntl } from 'svelte-intlayer/format';
import { useList } from 'svelte-intlayer/format';
import { useNumber } from 'svelte-intlayer/format';
import { usePercentage } from 'svelte-intlayer/format';
import { useRelativeTime } from 'svelte-intlayer/format';
import { useUnit } from 'svelte-intlayer/format';
import DemoRow from '../../components/ui/DemoRow.svelte';
import SegmentedControl from '../../components/ui/SegmentedControl.svelte';
import TabPanel from '../../components/ui/TabPanel.svelte';
const FORMATTING_APIS = [
  'hooks',
  'functions',
  'cachedIntl',
  'useIntl',
  'native',
] as const;
type FormattingApi = (typeof FORMATTING_APIS)[number];
type FormattingRow = {
  label: unknown;
  /** Code of the row, per API */
  snippets: Record<FormattingApi, string>;
  /** Output of the row, per API */
  results: Record<FormattingApi, string>;
};
const DAY_IN_MILLISECONDS = 864e5;
const now = new Date('2026-12-21T10:30:00Z');
const STACK = ['TypeScript', 'Svelte', 'Intlayer'];

  const content = useIntlayer('formatting-card');
  const { locale } = useLocale();
  let api = $state<FormattingApi>('hooks');
  let amount = $state(1234.5);

  const formatNumber = useNumber();
  const formatCurrency = useCurrency();
  const formatPercentage = usePercentage();
  const formatCompact = useCompact();
  const formatDate = useDate();
  const formatRelativeTime = useRelativeTime();
  const formatUnit = useUnit();
  const formatList = useList();
  const intl = useIntl();

  const inThreeDays = new Date(now.getTime() + 3 * DAY_IN_MILLISECONDS);
  const ratio = 0.237;

  const rows = $derived<FormattingRow[]>([
    {
      label: $content.rows.number,
      snippets: {
        hooks: `$formatNumber(${amount})`,
        functions: `number(${amount}, { locale })`,
        cachedIntl: `new Intl.NumberFormat(locale).format(${amount})`,
        useIntl: `new ($intl.NumberFormat)().format(${amount})`,
        native: `new globalThis.Intl.NumberFormat(locale).format(${amount})`,
      },
      results: {
        hooks: $formatNumber(amount),
        functions: number(amount, { locale: $locale }),
        cachedIntl: new CachedIntl.NumberFormat($locale).format(amount),
        useIntl: new ($intl.NumberFormat)().format(amount),
        native: new globalThis.Intl.NumberFormat($locale).format(amount),
      },
    },
    {
      label: $content.rows.currency,
      snippets: {
        hooks: `$formatCurrency(${amount}, { currency: 'EUR' })`,
        functions: `currency(${amount}, { locale, currency: 'EUR' })`,
        cachedIntl: `new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' })`,
        useIntl: `new ($intl.NumberFormat)({ style: 'currency', currency: 'EUR' })`,
        native: `new globalThis.Intl.NumberFormat(locale, { style: 'currency', … })`,
      },
      results: {
        hooks: $formatCurrency(amount, { currency: 'EUR' }),
        functions: currency(amount, { locale: $locale, currency: 'EUR' }),
        cachedIntl: new CachedIntl.NumberFormat($locale, {
          style: 'currency',
          currency: 'EUR',
        }).format(amount),
        useIntl: new ($intl.NumberFormat)({
          style: 'currency',
          currency: 'EUR',
        }).format(amount),
        native: new globalThis.Intl.NumberFormat($locale, {
          style: 'currency',
          currency: 'EUR',
        }).format(amount),
      },
    },
    {
      label: $content.rows.compact,
      snippets: {
        hooks: `$formatCompact(${amount * 1000})`,
        functions: `compact(${amount * 1000}, { locale })`,
        cachedIntl: `new Intl.NumberFormat(locale, { notation: 'compact' })`,
        useIntl: `new ($intl.NumberFormat)({ notation: 'compact' })`,
        native: `new globalThis.Intl.NumberFormat(locale, { notation: 'compact' })`,
      },
      results: {
        hooks: $formatCompact(amount * 1000),
        functions: compact(amount * 1000, { locale: $locale }),
        cachedIntl: new CachedIntl.NumberFormat($locale, {
          notation: 'compact',
        }).format(amount * 1000),
        useIntl: new ($intl.NumberFormat)({ notation: 'compact' }).format(
          amount * 1000
        ),
        native: new globalThis.Intl.NumberFormat($locale, {
          notation: 'compact',
        }).format(amount * 1000),
      },
    },
    {
      label: $content.rows.percentage,
      snippets: {
        hooks: `$formatPercentage(${ratio})`,
        functions: `percentage(${ratio}, { locale })`,
        cachedIntl: `new Intl.NumberFormat(locale, { style: 'percent' })`,
        useIntl: `new ($intl.NumberFormat)({ style: 'percent' })`,
        native: `new globalThis.Intl.NumberFormat(locale, { style: 'percent' })`,
      },
      results: {
        hooks: $formatPercentage(ratio),
        functions: percentage(ratio, { locale: $locale }),
        cachedIntl: new CachedIntl.NumberFormat($locale, {
          style: 'percent',
        }).format(ratio),
        useIntl: new ($intl.NumberFormat)({ style: 'percent' }).format(ratio),
        native: new globalThis.Intl.NumberFormat($locale, {
          style: 'percent',
        }).format(ratio),
      },
    },
    {
      label: $content.rows.date,
      snippets: {
        hooks: "$formatDate(now, { dateStyle: 'full', timeZone: 'UTC' })",
        functions: "date(now, { locale, dateStyle: 'full', timeZone: 'UTC' })",
        cachedIntl: "new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })",
        useIntl: "new ($intl.DateTimeFormat)({ dateStyle: 'full', timeZone: 'UTC' })",
        native:
          "new globalThis.Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })",
      },
      results: {
        hooks: $formatDate(now, { dateStyle: 'full', timeZone: 'UTC' }),
        functions: date(now, { locale: $locale, dateStyle: 'full', timeZone: 'UTC' }),
        cachedIntl: new CachedIntl.DateTimeFormat($locale, {
          dateStyle: 'full',
          timeZone: 'UTC',
        }).format(now),
        useIntl: new ($intl.DateTimeFormat)({ dateStyle: 'full', timeZone: 'UTC' }).format(now),
        native: new globalThis.Intl.DateTimeFormat($locale, {
          dateStyle: 'full',
          timeZone: 'UTC',
        }).format(now),
      },
    },
    {
      label: $content.rows.relativeTime,
      snippets: {
        hooks: "$formatRelativeTime(now, inThreeDays, { unit: 'day' })",
        functions: "relativeTime(now, inThreeDays, { locale, unit: 'day' })",
        cachedIntl: "new Intl.RelativeTimeFormat(locale).format(3, 'day')",
        useIntl: "new ($intl.RelativeTimeFormat)().format(3, 'day')",
        native:
          "new globalThis.Intl.RelativeTimeFormat(locale).format(3, 'day')",
      },
      results: {
        hooks: $formatRelativeTime(now, inThreeDays, { unit: 'day' }),
        functions: relativeTime(now, inThreeDays, {
          locale: $locale,
          unit: 'day',
        }),
        cachedIntl: new CachedIntl.RelativeTimeFormat($locale).format(
          3,
          'day'
        ),
        useIntl: new ($intl.RelativeTimeFormat)().format(3, 'day'),
        native: new globalThis.Intl.RelativeTimeFormat($locale).format(
          3,
          'day'
        ),
      },
    },
    {
      label: $content.rows.unit,
      snippets: {
        hooks:
          "useUnit()(42, { unit: 'kilometer-per-hour', unitDisplay: 'long' })",
        functions: "units(42, { locale, unit: 'kilometer-per-hour', … })",
        cachedIntl: "new Intl.NumberFormat(locale, { style: 'unit', unit: … })",
        useIntl: "new ($intl.NumberFormat)({ style: 'unit', unit: … })",
        native:
          "new globalThis.Intl.NumberFormat(locale, { style: 'unit', … })",
      },
      results: {
        hooks: $formatUnit(42, {
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }),
        functions: units(42, {
          locale: $locale,
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }),
        cachedIntl: new CachedIntl.NumberFormat($locale, {
          style: 'unit',
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }).format(42),
        useIntl: new ($intl.NumberFormat)({
          style: 'unit',
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }).format(42),
        native: new globalThis.Intl.NumberFormat($locale, {
          style: 'unit',
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }).format(42),
      },
    },
    {
      label: $content.rows.list,
      snippets: {
        hooks: '$formatList(stack)',
        functions: 'list(stack, { locale })',
        cachedIntl: 'new Intl.ListFormat(locale).format(stack)',
        useIntl: 'new ($intl.ListFormat)().format(stack)',
        native: 'new globalThis.Intl.ListFormat(locale).format(stack)',
      },
      results: {
        hooks: $formatList(STACK),
        functions: list(STACK, { locale: $locale }),
        cachedIntl: new CachedIntl.ListFormat($locale).format(STACK),
        useIntl: new ($intl.ListFormat)().format(STACK),
        native: new globalThis.Intl.ListFormat($locale).format(STACK),
      },
    },
  ]);

  const apiLabels: Record<FormattingApi, unknown> = $derived({
    hooks: $content.apis.hooks.label,
    functions: $content.apis.functions.label,
    cachedIntl: $content.apis.cachedIntl.label,
    useIntl: $content.apis.useIntl.label,
    native: $content.apis.native.label,
  });
  const apiDescriptions: Record<FormattingApi, unknown> = $derived({
    hooks: $content.apis.hooks.description,
    functions: $content.apis.functions.description,
    cachedIntl: $content.apis.cachedIntl.description,
    useIntl: $content.apis.useIntl.description,
    native: $content.apis.native.description,
  });

  

</script>
<div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <SegmentedControl label={$content.apiLabel.value} value={api} onChange={(value) => api = value} options={FORMATTING_APIS.map((formattingApi) => ({
            value: formattingApi,
            label: apiLabels[formattingApi],
          }))} />
        <label class="flex items-center gap-2 text-sm">
          <span class="text-neutral"><ContentNode node={$content.amountLabel} /></span>
          <input type="number" value={amount} step={0.5} oninput={(event) => (amount = Number(event.currentTarget.value))} class="w-32 rounded-lg border border-border bg-background px-3 py-1.5 font-mono outline-none focus:border-accent" />
        </label>
      </div>

      {#each FORMATTING_APIS as formattingApi}<TabPanel isActive={formattingApi === api} class="flex flex-col gap-5">
          <p class="text-sm leading-relaxed text-neutral">
            <ContentNode node={apiDescriptions[formattingApi]} />
          </p>

          <div>
            {#each rows as row}<DemoRow api={row.label} call={row.snippets[formattingApi]}>
                <span class="font-medium">{row.results[formattingApi]}</span>
              </DemoRow>{/each}
          </div>
        </TabPanel>{/each}
    </div>
