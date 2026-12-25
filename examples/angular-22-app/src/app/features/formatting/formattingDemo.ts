import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import {
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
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
} from 'angular-intlayer/format';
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
import { DemoRow } from '../../components/ui/demoRow';
import { SegmentedControl } from '../../components/ui/segmentedControl';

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
/**
 * Fixed date of the examples: the page is pre-rendered at build time, so a
 * clock read would differ between the HTML and the browser.
 */
const now = new Date('2026-12-21T10:30:00Z');
const inThreeDays = new Date(now.getTime() + 3 * DAY_IN_MILLISECONDS);
const RATIO = 0.237;
const STACK = ['TypeScript', 'Angular', 'Intlayer'];

/** The same values formatted with each formatting API of Intlayer. */
@Component({
  selector: 'app-formatting-demo',
  imports: [DemoRow, IntlayerNodeComponent, SegmentedControl],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-4">
      <app-segmented-control
        [label]="content().apiLabel.value"
        [(value)]="api"
        [options]="apiOptions()"
      />
      <label class="flex items-center gap-2 text-sm">
        <span class="text-neutral"
          ><intlayer-node [node]="content().amountLabel"
        /></span>
        <input
          type="number"
          [value]="amount()"
          step="0.5"
          (input)="updateAmount($event)"
          class="w-32 rounded-lg border border-border bg-background px-3 py-1.5 font-mono outline-none focus:border-accent"
        />
      </label>
    </div>

    @for (formattingApi of formattingApis; track formattingApi) {
      <div [hidden]="formattingApi !== api()" class="flex flex-col gap-5">
        <p class="text-sm leading-relaxed text-neutral">
          <intlayer-node [node]="content().apis[formattingApi].description" />
        </p>

        <div>
          @for (row of rows(); track row.snippets.hooks) {
            <app-demo-row
              [api]="row.label"
              [call]="row.snippets[formattingApi]"
            >
              <span class="font-medium">{{ row.results[formattingApi] }}</span>
            </app-demo-row>
          }
        </div>
      </div>
    }
  `,
  host: { class: 'flex flex-col gap-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormattingDemo {
  protected readonly content = useIntlayer('formatting-card');
  private readonly locale = useLocale().locale;

  protected readonly formattingApis = FORMATTING_APIS;
  protected readonly api = signal<FormattingApi>('hooks');
  protected readonly amount = signal(1234.5);

  // Each helper is a signal of a formatter that follows the locale
  private readonly formatNumber = useNumber();
  private readonly formatCurrency = useCurrency();
  private readonly formatPercentage = usePercentage();
  private readonly formatCompact = useCompact();
  private readonly formatDate = useDate();
  private readonly formatRelativeTime = useRelativeTime();
  private readonly formatUnit = useUnit();
  private readonly formatList = useList();
  private readonly intl = useIntl();

  protected readonly apiOptions = computed(() => {
    const { apis } = this.content();

    return FORMATTING_APIS.map((formattingApi) => ({
      value: formattingApi,
      label: apis[formattingApi].label,
    }));
  });

  protected readonly rows = computed<FormattingRow[]>(() => {
    const { rows } = this.content();
    const locale = this.locale();
    const amount = this.amount();
    const intl = this.intl();

    return [
      {
        label: rows.number,
        snippets: {
          hooks: `formatNumber()(${amount})`,
          functions: `number(${amount}, { locale })`,
          cachedIntl: `new Intl.NumberFormat(locale).format(${amount})`,
          useIntl: `new intl().NumberFormat().format(${amount})`,
          native: `new globalThis.Intl.NumberFormat(locale).format(${amount})`,
        },
        results: {
          hooks: this.formatNumber()(amount),
          functions: number(amount, { locale }),
          cachedIntl: new CachedIntl.NumberFormat(locale).format(amount),
          useIntl: new intl.NumberFormat().format(amount),
          native: new globalThis.Intl.NumberFormat(locale).format(amount),
        },
      },
      {
        label: rows.currency,
        snippets: {
          hooks: `formatCurrency()(${amount}, { currency: 'EUR' })`,
          functions: `currency(${amount}, { locale, currency: 'EUR' })`,
          cachedIntl: `new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' })`,
          useIntl: `new intl().NumberFormat({ style: 'currency', currency: 'EUR' })`,
          native: `new globalThis.Intl.NumberFormat(locale, { style: 'currency', … })`,
        },
        results: {
          hooks: this.formatCurrency()(amount, { currency: 'EUR' }),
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
          hooks: `formatCompact()(${amount * 1000})`,
          functions: `compact(${amount * 1000}, { locale })`,
          cachedIntl: `new Intl.NumberFormat(locale, { notation: 'compact' })`,
          useIntl: `new intl().NumberFormat({ notation: 'compact' })`,
          native: `new globalThis.Intl.NumberFormat(locale, { notation: 'compact' })`,
        },
        results: {
          hooks: this.formatCompact()(amount * 1000),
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
          hooks: `formatPercentage()(${RATIO})`,
          functions: `percentage(${RATIO}, { locale })`,
          cachedIntl: `new Intl.NumberFormat(locale, { style: 'percent' })`,
          useIntl: `new intl().NumberFormat({ style: 'percent' })`,
          native: `new globalThis.Intl.NumberFormat(locale, { style: 'percent' })`,
        },
        results: {
          hooks: this.formatPercentage()(RATIO),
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
          hooks: "formatDate()(now, { dateStyle: 'full', timeZone: 'UTC' })",
          functions:
            "date(now, { locale, dateStyle: 'full', timeZone: 'UTC' })",
          cachedIntl:
            "new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })",
          useIntl:
            "new intl().DateTimeFormat({ dateStyle: 'full', timeZone: 'UTC' })",
          native:
            "new globalThis.Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' })",
        },
        results: {
          hooks: this.formatDate()(now, { dateStyle: 'full', timeZone: 'UTC' }),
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
          hooks: "formatRelativeTime()(now, inThreeDays, { unit: 'day' })",
          functions: "relativeTime(now, inThreeDays, { locale, unit: 'day' })",
          cachedIntl: "new Intl.RelativeTimeFormat(locale).format(3, 'day')",
          useIntl: "new intl().RelativeTimeFormat().format(3, 'day')",
          native:
            "new globalThis.Intl.RelativeTimeFormat(locale).format(3, 'day')",
        },
        results: {
          hooks: this.formatRelativeTime()(now, inThreeDays, { unit: 'day' }),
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
          hooks:
            "formatUnit()(42, { unit: 'kilometer-per-hour', unitDisplay: 'long' })",
          functions: "units(42, { locale, unit: 'kilometer-per-hour', … })",
          cachedIntl:
            "new Intl.NumberFormat(locale, { style: 'unit', unit: … })",
          useIntl: "new intl().NumberFormat({ style: 'unit', unit: … })",
          native:
            "new globalThis.Intl.NumberFormat(locale, { style: 'unit', … })",
        },
        results: {
          hooks: this.formatUnit()(42, {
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
          hooks: 'formatList()(stack)',
          functions: 'list(stack, { locale })',
          cachedIntl: 'new Intl.ListFormat(locale).format(stack)',
          useIntl: 'new intl().ListFormat().format(stack)',
          native: 'new globalThis.Intl.ListFormat(locale).format(stack)',
        },
        results: {
          hooks: this.formatList()(STACK),
          functions: list(STACK, { locale }),
          cachedIntl: new CachedIntl.ListFormat(locale).format(STACK),
          useIntl: new intl.ListFormat().format(STACK),
          native: new globalThis.Intl.ListFormat(locale).format(STACK),
        },
      },
    ];
  });

  protected updateAmount = (event: Event) =>
    this.amount.set(Number((event.target as HTMLInputElement).value));
}
