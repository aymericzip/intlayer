import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import {
  getIntlayer,
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
import { useTracker } from 'angular-intlayer/analytics';
import {
  getLocaleName,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { CodeBlock, InlineCode } from '../ui/codeBlock';
import { Icon } from '../ui/icon';
import { getVisibleLocales } from '../ui/visibleLocales';
import { ANGULAR_DOCS_URL } from './header';

/** Value of `{{framework}}` in the title: the name, in the accent color. */
const FRAMEWORK_NAME = '<span class="text-accent">Angular</span>';

/** Lines before the first locale in the snippet. */
const LINES_BEFORE_LOCALES = 2;

/** `en` stays bare, `'en-GB'` needs quotes to be a valid object key. */
const toObjectKey = (locale: LocalesValues): string =>
  /^[a-z]+$/.test(locale) ? locale : `'${locale}'`;

/** The content file of the title, with the value of the visible locales. */
const getTitleSnippet = (
  visibleLocales: LocalesValues[],
  hiddenCount: number
): string =>
  [
    'hero: {',
    '  title: insert(html(t({',
    ...visibleLocales.map(
      (locale) =>
        `    ${toObjectKey(locale)}: '${getIntlayer('showcase', locale).hero.title({ framework: '{{framework}}' })}',`
    ),
    ...(hiddenCount > 0 ? [`    // + ${hiddenCount} locales`] : []),
    '  }))),',
    '}',
  ].join('\n');

/**
 * Title of the page, its two actions, and the content file behind it. The
 * file shows the first locales and the current one, whose line lights up when
 * the language changes.
 */
@Component({
  selector: 'app-hero',
  imports: [CodeBlock, Icon, InlineCode, IntlayerNodeComponent],
  template: `
    <div>
      <p class="font-mono text-xs text-neutral">
        <intlayer-node [node]="content().hero.framework" /> ·
        <intlayer-node
          [node]="content().hero.featureCount({ count: featureCount() })"
        />
      </p>
      <h1
        class="mt-4 max-w-2xl text-4xl leading-[1.08] font-medium tracking-[-0.02em] text-balance sm:text-5xl"
      >
        <intlayer-node
          [node]="content().hero.title({ framework: frameworkName })"
        />
      </h1>
      <p class="mt-5 max-w-xl text-lg leading-7 text-neutral">
        <intlayer-node [node]="content().hero.description" />
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <a
          href="#locale"
          (click)="tracker.track('features_browse_click')"
          class="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
        >
          <intlayer-node [node]="content().hero.browse" />
          <svg appIcon="arrowRight"></svg>
        </a>
        <a
          [href]="docsUrl()"
          target="_blank"
          rel="noopener"
          (click)="tracker.track('documentation_click')"
          class="inline-flex h-11 items-center gap-2 rounded-full border border-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-card-hover active:scale-[0.98]"
        >
          <intlayer-node [node]="content().header.documentation" />
          <svg appIcon="arrowUpRight"></svg>
        </a>
      </div>
    </div>

    <figure>
      <div class="overflow-hidden rounded-xl border border-border bg-card">
        <div
          class="border-b border-border px-4 py-2.5 font-mono text-xs text-neutral"
        >
          showcase.content.ts
        </div>
        <pre
          appCodeBlock
          [code]="titleSnippet()"
          [lineClass]="getLineClass"
          class="py-4 leading-5 whitespace-pre-wrap"
        ></pre>
        <div
          class="flex items-center justify-between gap-4 border-t border-border px-4 py-2.5 text-xs"
        >
          <code
            appInlineCode
            code="useIntlayer('showcase')().hero.title({ framework })"
          ></code>
          <span class="text-neutral">
            <intlayer-node [node]="content().hero.rendered" />
            <span class="text-foreground">{{ localeName() }}</span>
          </span>
        </div>
      </div>
    </figure>
  `,
  host: {
    id: 'top',
    class:
      'grid grid-cols-1 items-center gap-12 border-b border-border px-6 py-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:py-24',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  readonly featureCount = input.required<number>();

  protected readonly content = useIntlayer('showcase');
  protected readonly frameworkName = FRAMEWORK_NAME;
  protected readonly tracker = useTracker();
  private readonly locale = useLocale().locale;

  private readonly visibleLocaleList = computed(() =>
    getVisibleLocales(
      localeMap(({ locale }) => locale),
      this.locale()
    )
  );

  protected readonly titleSnippet = computed(() => {
    const { visibleLocales, hiddenCount } = this.visibleLocaleList();

    return getTitleSnippet(visibleLocales, hiddenCount);
  });

  private readonly currentLineIndex = computed(
    () =>
      LINES_BEFORE_LOCALES +
      this.visibleLocaleList().visibleLocales.indexOf(this.locale())
  );

  protected readonly getLineClass = (lineIndex: number): string =>
    lineIndex === this.currentLineIndex()
      ? 'border-s-2 px-4 transition-colors border-accent bg-accent/8'
      : 'border-s-2 px-4 transition-colors border-transparent';

  protected readonly localeName = computed(() => getLocaleName(this.locale()));
  protected readonly docsUrl = computed(() =>
    getLocalizedUrl(ANGULAR_DOCS_URL, this.locale())
  );
}
