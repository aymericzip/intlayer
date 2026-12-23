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
import { html, type TemplateResult } from 'lit';
import { useIntlayer, useLocale } from 'lit-intlayer';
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
} from 'lit-intlayer/format';
import { customElement, state } from 'lit/decorators.js';
import { demoRow } from '../../components/ui/DemoRow';
import { segmentedControl } from '../../components/ui/SegmentedControl';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { tabPanel } from '../../components/ui/TabPanel';

const FORMATTING_APIS = [
  'controllers',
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
/**
 * Fixed date of the examples, formatted in UTC: the page is pre-rendered at
 * build time, so a clock read or the time zone of the build machine would
 * differ from the browser.
 */
const now = new Date('2026-12-21T10:30:00Z');
const inThreeDays = new Date(now.getTime() + 3 * DAY_IN_MILLISECONDS);
const RATIO = 0.237;
const STACK = ['TypeScript', 'Lit', 'Intlayer'];

/** The same values formatted with each formatting API of Intlayer. */
@customElement('formatting-demo')
export class FormattingDemo extends ShowcaseElement {
  private readonly content = useIntlayer('formatting-card').observe(this);

  private readonly locale = useLocale(this);

  // Reactive controllers: each one updates the element when the locale changes
  private readonly formatNumber = useNumber(this);
  private readonly formatCurrency = useCurrency(this);
  private readonly formatPercentage = usePercentage(this);
  private readonly formatCompact = useCompact(this);
  private readonly formatDate = useDate(this);
  private readonly formatRelativeTime = useRelativeTime(this);
  private readonly formatUnit = useUnit(this);
  private readonly formatList = useList(this);
  private readonly intl = useIntl(this);

  @state() private api: FormattingApi = 'controllers';

  @state() private amount = 1234.5;

  private getRows(): FormattingRow[] {
    const { rows } = this.content;
    const { amount } = this;
    const { locale } = this.locale;
    const intl = this.intl.value;

    return [
      {
        label: rows.number,
        snippets: {
          controllers: `useNumber(this).value(${amount})`,
          functions: `number(${amount}, { locale })`,
          cachedIntl: `new Intl.NumberFormat(locale).format(${amount})`,
          useIntl: `new intl.NumberFormat().format(${amount})`,
          native: `new globalThis.Intl.NumberFormat(locale).format(${amount})`,
        },
        results: {
          controllers: this.formatNumber.value(amount),
          functions: number(amount, { locale }),
          cachedIntl: new CachedIntl.NumberFormat(locale).format(amount),
          useIntl: new intl.NumberFormat().format(amount),
          native: new globalThis.Intl.NumberFormat(locale).format(amount),
        },
      },
      {
        label: rows.currency,
        snippets: {
          controllers: `useCurrency(this).value(${amount}, { currency: 'EUR' })`,
          functions: `currency(${amount}, { locale, currency: 'EUR' })`,
          cachedIntl: `new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' })`,
          useIntl: `new intl.NumberFormat({ style: 'currency', currency: 'EUR' })`,
          native: `new globalThis.Intl.NumberFormat(locale, { style: 'currency', … })`,
        },
        results: {
          controllers: this.formatCurrency.value(amount, { currency: 'EUR' }),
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
          controllers: `useCompact(this).value(${amount * 1000})`,
          functions: `compact(${amount * 1000}, { locale })`,
          cachedIntl: `new Intl.NumberFormat(locale, { notation: 'compact' })`,
          useIntl: `new intl.NumberFormat({ notation: 'compact' })`,
          native: `new globalThis.Intl.NumberFormat(locale, { notation: 'compact' })`,
        },
        results: {
          controllers: this.formatCompact.value(amount * 1000),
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
          controllers: `usePercentage(this).value(${RATIO})`,
          functions: `percentage(${RATIO}, { locale })`,
          cachedIntl: `new Intl.NumberFormat(locale, { style: 'percent' })`,
          useIntl: `new intl.NumberFormat({ style: 'percent' })`,
          native: `new globalThis.Intl.NumberFormat(locale, { style: 'percent' })`,
        },
        results: {
          controllers: this.formatPercentage.value(RATIO),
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
          controllers:
            "useDate(this).value(now, { dateStyle: 'full', timeZone: 'UTC' })",
          functions:
            "date(now, { locale, dateStyle: 'full', timeZone: 'UTC' })",
          cachedIntl:
            "new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })",
          useIntl:
            "new intl.DateTimeFormat({ dateStyle: 'full', timeZone: 'UTC' })",
          native:
            "new globalThis.Intl.DateTimeFormat(locale, { dateStyle: 'full', … })",
        },
        results: {
          controllers: this.formatDate.value(now, {
            dateStyle: 'full',
            timeZone: 'UTC',
          }),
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
          controllers:
            "useRelativeTime(this).value(now, inThreeDays, { unit: 'day' })",
          functions: "relativeTime(now, inThreeDays, { locale, unit: 'day' })",
          cachedIntl: "new Intl.RelativeTimeFormat(locale).format(3, 'day')",
          useIntl: "new intl.RelativeTimeFormat().format(3, 'day')",
          native:
            "new globalThis.Intl.RelativeTimeFormat(locale).format(3, 'day')",
        },
        results: {
          controllers: this.formatRelativeTime.value(now, inThreeDays, {
            unit: 'day',
          }),
          functions: relativeTime(now, inThreeDays, { locale, unit: 'day' }),
          cachedIntl: new CachedIntl.RelativeTimeFormat(locale).format(
            3,
            'day'
          ),
          useIntl: new intl.RelativeTimeFormat().format(3, 'day'),
          native: new globalThis.Intl.RelativeTimeFormat(locale).format(
            3,
            'day'
          ),
        },
      },
      {
        label: rows.unit,
        snippets: {
          controllers:
            "useUnit(this).value(42, { unit: 'kilometer-per-hour', unitDisplay: 'long' })",
          functions: "units(42, { locale, unit: 'kilometer-per-hour', … })",
          cachedIntl:
            "new Intl.NumberFormat(locale, { style: 'unit', unit: … })",
          useIntl: "new intl.NumberFormat({ style: 'unit', unit: … })",
          native:
            "new globalThis.Intl.NumberFormat(locale, { style: 'unit', … })",
        },
        results: {
          controllers: this.formatUnit.value(42, {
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
          controllers: 'useList(this).value(stack)',
          functions: 'list(stack, { locale })',
          cachedIntl: 'new Intl.ListFormat(locale).format(stack)',
          useIntl: 'new intl.ListFormat().format(stack)',
          native: 'new globalThis.Intl.ListFormat(locale).format(stack)',
        },
        results: {
          controllers: this.formatList.value(STACK),
          functions: list(STACK, { locale }),
          cachedIntl: new CachedIntl.ListFormat(locale).format(STACK),
          useIntl: new intl.ListFormat().format(STACK),
          native: new globalThis.Intl.ListFormat(locale).format(STACK),
        },
      },
    ];
  }

  protected override render(): TemplateResult {
    const { apis, apiLabel, amountLabel } = this.content;
    const rows = this.getRows();
    const apiLabels: Record<FormattingApi, unknown> = {
      controllers: apis.controllers.label,
      functions: apis.functions.label,
      cachedIntl: apis.cachedIntl.label,
      useIntl: apis.useIntl.label,
      native: apis.native.label,
    };
    const apiDescriptions: Record<FormattingApi, unknown> = {
      controllers: apis.controllers.description,
      functions: apis.functions.description,
      cachedIntl: apis.cachedIntl.description,
      useIntl: apis.useIntl.description,
      native: apis.native.description,
    };

    return html`<div class="flex flex-col gap-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        ${segmentedControl<FormattingApi>({
          label: apiLabel.value,
          value: this.api,
          onChange: (api) => {
            this.api = api;
          },
          options: FORMATTING_APIS.map((formattingApi) => ({
            value: formattingApi,
            label: apiLabels[formattingApi],
          })),
        })}
        <label class="flex items-center gap-2 text-sm">
          <span class="text-neutral">${amountLabel}</span>
          <input
            type="number"
            value=${this.amount}
            .value=${String(this.amount)}
            step="0.5"
            @input=${(event: InputEvent) => {
              this.amount = Number((event.target as HTMLInputElement).value);
            }}
            class="w-32 rounded-lg border border-border bg-background px-3 py-1.5 font-mono outline-none focus:border-accent"
          />
        </label>
      </div>

      ${FORMATTING_APIS.map((formattingApi) =>
        tabPanel(
          formattingApi === this.api,
          html`<p class="text-sm leading-relaxed text-neutral">
              ${apiDescriptions[formattingApi]}
            </p>

            <div>
              ${rows.map((row) =>
                demoRow(
                  { api: row.label, call: row.snippets[formattingApi] },
                  html`<span class="font-medium"
                    >${row.results[formattingApi]}</span
                  >`
                )
              )}
            </div>`,
          'flex flex-col gap-5'
        )
      )}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'formatting-demo': FormattingDemo;
  }
}
