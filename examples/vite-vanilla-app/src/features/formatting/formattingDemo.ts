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
import { useIntlayer, useLocale } from 'vanilla-intlayer';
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
} from 'vanilla-intlayer/format';
import { demoRow } from '../../components/ui/demoRow';
import { defineAction, defineRegion } from '../../components/ui/dom';
import { type HtmlValue, html, type SafeHtml } from '../../components/ui/html';
import { getSelectedTab, tabPanel, tabSwitch } from '../../components/ui/tabs';

const FORMATTING_APIS = [
  'hooks',
  'functions',
  'cachedIntl',
  'useIntl',
  'native',
] as const;

type FormattingApi = (typeof FORMATTING_APIS)[number];

type FormattingRow = {
  label: HtmlValue;
  /** Code of the row, per API */
  snippets: Record<FormattingApi, string>;
  /** Output of the row, per API */
  results: Record<FormattingApi, string>;
};

const TAB_GROUP = 'formatting-api';
const DAY_IN_MILLISECONDS = 864e5;
/**
 * Fixed date of the examples: the page is pre-rendered at build time, so a
 * clock read would differ between the HTML and the browser. Dates are
 * formatted in UTC, or the day would depend on the time zone of each side.
 */
const now = new Date('2026-12-21T10:30:00Z');
const inThreeDays = new Date(now.getTime() + 3 * DAY_IN_MILLISECONDS);
const RATIO = 0.237;
const STACK = ['TypeScript', 'Vite', 'Intlayer'];

/** Amount typed in the input. */
let amount = 1234.5;

/** The rows of the table: each value formatted with each API. */
const getRows = (): FormattingRow[] => {
  const { rows } = useIntlayer('formatting-card');
  const { locale } = useLocale();
  // Formatters bound to the locale of the client
  const formatNumber = useNumber();
  const formatCurrency = useCurrency();
  const formatPercentage = usePercentage();
  const formatCompact = useCompact();
  const formatDate = useDate();
  const formatRelativeTime = useRelativeTime();
  const formatUnit = useUnit();
  const formatList = useList();
  const { intl } = useIntl();

  return [
    {
      label: rows.number,
      snippets: {
        hooks: `useNumber()(${amount})`,
        functions: `number(${amount}, { locale })`,
        cachedIntl: `new Intl.NumberFormat(locale).format(${amount})`,
        useIntl: `new intl.NumberFormat().format(${amount})`,
        native: `new globalThis.Intl.NumberFormat(locale).format(${amount})`,
      },
      results: {
        hooks: formatNumber(amount),
        functions: number(amount, { locale }),
        cachedIntl: new CachedIntl.NumberFormat(locale).format(amount),
        useIntl: new intl.NumberFormat().format(amount),
        native: new globalThis.Intl.NumberFormat(locale).format(amount),
      },
    },
    {
      label: rows.currency,
      snippets: {
        hooks: `useCurrency()(${amount}, { currency: 'EUR' })`,
        functions: `currency(${amount}, { locale, currency: 'EUR' })`,
        cachedIntl: `new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' })`,
        useIntl: `new intl.NumberFormat({ style: 'currency', currency: 'EUR' })`,
        native: `new globalThis.Intl.NumberFormat(locale, { style: 'currency', … })`,
      },
      results: {
        hooks: formatCurrency(amount, { currency: 'EUR' }),
        functions: currency(amount, { locale, currency: 'EUR' }),
        cachedIntl: new CachedIntl.NumberFormat(locale, {
          style: 'currency',
          currency: 'EUR',
        }).format(amount),
        useIntl: new intl.NumberFormat({
          style: 'currency',
          currency: 'EUR',
        }).format(amount),
        native: new globalThis.Intl.NumberFormat(locale, {
          style: 'currency',
          currency: 'EUR',
        }).format(amount),
      },
    },
    {
      label: rows.compact,
      snippets: {
        hooks: `useCompact()(${amount * 1000})`,
        functions: `compact(${amount * 1000}, { locale })`,
        cachedIntl: `new Intl.NumberFormat(locale, { notation: 'compact' })`,
        useIntl: `new intl.NumberFormat({ notation: 'compact' })`,
        native: `new globalThis.Intl.NumberFormat(locale, { notation: 'compact' })`,
      },
      results: {
        hooks: formatCompact(amount * 1000),
        functions: compact(amount * 1000, { locale }),
        cachedIntl: new CachedIntl.NumberFormat(locale, {
          notation: 'compact',
        }).format(amount * 1000),
        useIntl: new intl.NumberFormat({ notation: 'compact' }).format(
          amount * 1000
        ),
        native: new globalThis.Intl.NumberFormat(locale, {
          notation: 'compact',
        }).format(amount * 1000),
      },
    },
    {
      label: rows.percentage,
      snippets: {
        hooks: `usePercentage()(${RATIO})`,
        functions: `percentage(${RATIO}, { locale })`,
        cachedIntl: `new Intl.NumberFormat(locale, { style: 'percent' })`,
        useIntl: `new intl.NumberFormat({ style: 'percent' })`,
        native: `new globalThis.Intl.NumberFormat(locale, { style: 'percent' })`,
      },
      results: {
        hooks: formatPercentage(RATIO),
        functions: percentage(RATIO, { locale }),
        cachedIntl: new CachedIntl.NumberFormat(locale, {
          style: 'percent',
        }).format(RATIO),
        useIntl: new intl.NumberFormat({ style: 'percent' }).format(RATIO),
        native: new globalThis.Intl.NumberFormat(locale, {
          style: 'percent',
        }).format(RATIO),
      },
    },
    {
      label: rows.date,
      snippets: {
        hooks: "useDate()(now, { dateStyle: 'full', timeZone: 'UTC' })",
        functions: "date(now, { locale, dateStyle: 'full', timeZone: 'UTC' })",
        cachedIntl:
          "new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })",
        useIntl:
          "new intl.DateTimeFormat({ dateStyle: 'full', timeZone: 'UTC' })",
        native:
          "new globalThis.Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })",
      },
      results: {
        hooks: formatDate(now, { dateStyle: 'full', timeZone: 'UTC' }),
        functions: date(now, { locale, dateStyle: 'full', timeZone: 'UTC' }),
        cachedIntl: new CachedIntl.DateTimeFormat(locale, {
          dateStyle: 'full',
          timeZone: 'UTC',
        }).format(now),
        useIntl: new intl.DateTimeFormat({
          dateStyle: 'full',
          timeZone: 'UTC',
        }).format(now),
        native: new globalThis.Intl.DateTimeFormat(locale, {
          dateStyle: 'full',
          timeZone: 'UTC',
        }).format(now),
      },
    },
    {
      label: rows.relativeTime,
      snippets: {
        hooks: "useRelativeTime()(now, inThreeDays, { unit: 'day' })",
        functions: "relativeTime(now, inThreeDays, { locale, unit: 'day' })",
        cachedIntl: "new Intl.RelativeTimeFormat(locale).format(3, 'day')",
        useIntl: "new intl.RelativeTimeFormat().format(3, 'day')",
        native:
          "new globalThis.Intl.RelativeTimeFormat(locale).format(3, 'day')",
      },
      results: {
        hooks: formatRelativeTime(now, inThreeDays, { unit: 'day' }),
        functions: relativeTime(now, inThreeDays, { locale, unit: 'day' }),
        cachedIntl: new CachedIntl.RelativeTimeFormat(locale).format(3, 'day'),
        useIntl: new intl.RelativeTimeFormat().format(3, 'day'),
        native: new globalThis.Intl.RelativeTimeFormat(locale).format(3, 'day'),
      },
    },
    {
      label: rows.unit,
      snippets: {
        hooks:
          "useUnit()(42, { unit: 'kilometer-per-hour', unitDisplay: 'long' })",
        functions: "units(42, { locale, unit: 'kilometer-per-hour', … })",
        cachedIntl: "new Intl.NumberFormat(locale, { style: 'unit', unit: … })",
        useIntl: "new intl.NumberFormat({ style: 'unit', unit: … })",
        native:
          "new globalThis.Intl.NumberFormat(locale, { style: 'unit', … })",
      },
      results: {
        hooks: formatUnit(42, {
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }),
        functions: units(42, {
          locale,
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }),
        cachedIntl: new CachedIntl.NumberFormat(locale, {
          style: 'unit',
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }).format(42),
        useIntl: new intl.NumberFormat({
          style: 'unit',
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }).format(42),
        native: new globalThis.Intl.NumberFormat(locale, {
          style: 'unit',
          unit: 'kilometer-per-hour',
          unitDisplay: 'long',
        }).format(42),
      },
    },
    {
      label: rows.list,
      snippets: {
        hooks: 'useList()(stack)',
        functions: 'list(stack, { locale })',
        cachedIntl: 'new Intl.ListFormat(locale).format(stack)',
        useIntl: 'new intl.ListFormat().format(stack)',
        native: 'new globalThis.Intl.ListFormat(locale).format(stack)',
      },
      results: {
        hooks: formatList(STACK),
        functions: list(STACK, { locale }),
        cachedIntl: new CachedIntl.ListFormat(locale).format(STACK),
        useIntl: new intl.ListFormat().format(STACK),
        native: new globalThis.Intl.ListFormat(locale).format(STACK),
      },
    },
  ];
};

/** The rows of one API, rendered again when the amount changes. */
const rowsRegions = Object.fromEntries(
  FORMATTING_APIS.map((formattingApi) => [
    formattingApi,
    defineRegion(
      `formatting-rows-${formattingApi}`,
      () =>
        html`${getRows().map((row) =>
          demoRow({
            api: row.label,
            call: row.snippets[formattingApi],
            result: html`<span class="font-medium"
              >${row.results[formattingApi]}</span
            >`,
          })
        )}`
    ),
  ])
) as Record<FormattingApi, ReturnType<typeof defineRegion>>;

const AMOUNT_ACTION = defineAction('formatting:amount', (input) => {
  amount = Number((input as HTMLInputElement).value);

  for (const region of Object.values(rowsRegions)) region.refresh();
});

/** The same values formatted with each formatting API of Intlayer. */
export const renderFormattingDemo = (): SafeHtml => {
  const content = useIntlayer('formatting-card');
  const api = getSelectedTab(TAB_GROUP, FORMATTING_APIS, 'hooks');
  const apiLabels: Record<FormattingApi, HtmlValue> = {
    hooks: content.apis.hooks.label,
    functions: content.apis.functions.label,
    cachedIntl: content.apis.cachedIntl.label,
    useIntl: content.apis.useIntl.label,
    native: content.apis.native.label,
  };
  const apiDescriptions: Record<FormattingApi, HtmlValue> = {
    hooks: content.apis.hooks.description,
    functions: content.apis.functions.description,
    cachedIntl: content.apis.cachedIntl.description,
    useIntl: content.apis.useIntl.description,
    native: content.apis.native.description,
  };

  return html`<div class="flex flex-col gap-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
      ${tabSwitch({
        tabGroup: TAB_GROUP,
        label: content.apiLabel.value,
        defaultValue: 'hooks',
        options: FORMATTING_APIS.map((formattingApi) => ({
          value: formattingApi,
          label: apiLabels[formattingApi],
        })),
      })}
      <label class="flex items-center gap-2 text-sm">
        <span class="text-neutral">${content.amountLabel}</span>
        <input
          type="number"
          value="${amount}"
          step="0.5"
          data-input="${AMOUNT_ACTION}"
          class="w-32 rounded-lg border border-border bg-background px-3 py-1.5 font-mono outline-none focus:border-accent"
        />
      </label>
    </div>

    ${FORMATTING_APIS.map((formattingApi) =>
      tabPanel({
        tabGroup: TAB_GROUP,
        value: formattingApi,
        isActive: formattingApi === api,
        className: 'flex flex-col gap-5',
        content: html`<p class="text-sm leading-relaxed text-neutral">
            ${apiDescriptions[formattingApi]}
          </p>
          ${rowsRegions[formattingApi].render()}`,
      })
    )}
  </div>`;
};
