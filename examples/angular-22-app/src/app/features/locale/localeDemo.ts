import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import {
  IntlayerNodeComponent,
  useIntlayer,
  useLocaleStorage,
} from 'angular-intlayer';
import {
  getHTMLTextDir,
  getLocaleLang,
  getLocaleName,
  getMultilingualUrls,
  localeMap,
} from 'intlayer';
import { injectLocaleSwitch } from '../../components/layout/localeSwitch';
import { injectBrowserValue } from '../../components/ui/browserValue';
import { CodeBlock } from '../../components/ui/codeBlock';
import { Panel } from '../../components/ui/panel';
import { getVisibleLocales } from '../../components/ui/visibleLocales';

/** Reads the current locale, switches it, and lists the localized URLs. */
@Component({
  selector: 'app-locale-demo',
  imports: [CodeBlock, IntlayerNodeComponent, Panel],
  template: `
    <app-panel [heading]="content().currentLocaleTitle">
      <dl>
        @for (fact of facts(); track $index) {
          <div
            class="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0"
          >
            <dt class="text-sm text-neutral">
              <intlayer-node [node]="fact.label" />
            </dt>
            <dd class="text-end font-mono text-sm">{{ fact.value }}</dd>
          </div>
        }
      </dl>
    </app-panel>

    <div class="grid gap-4">
      <app-panel [heading]="content().switchTitle">
        <p class="mb-3 text-sm text-neutral">
          <intlayer-node [node]="content().switchDescription" />
        </p>
        <!-- The first locales and the current one: the header lists them all -->
        <div class="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
          @for (
            optionLocale of visibleLocaleList().visibleLocales;
            track optionLocale
          ) {
            <button
              type="button"
              [attr.lang]="optionLocale"
              (click)="setLocale(optionLocale)"
              class="cursor-pointer rounded-lg border px-3 py-2 text-start transition-colors"
              [class]="
                optionLocale === locale()
                  ? 'border-accent bg-accent/10'
                  : 'border-border hover:bg-card-hover'
              "
            >
              <span class="block font-mono text-xs text-neutral">
                {{ optionLocale }}
              </span>
              <span class="block truncate text-sm">
                {{ getLocaleName(optionLocale) }}
              </span>
            </button>
          }
        </div>
      </app-panel>

      <app-panel [heading]="content().urlsTitle">
        <p class="mb-3 text-sm text-neutral">
          <intlayer-node [node]="content().urlsDescription" />
        </p>
        <pre
          appCodeBlock
          language="html"
          [code]="alternateLinks()"
          class="leading-6 wrap-break-word whitespace-pre-wrap"
        ></pre>
      </app-panel>
    </div>
  `,
  host: { class: 'grid gap-4 lg:grid-cols-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocaleDemo {
  protected readonly content = useIntlayer('locale-card');
  private readonly localeSwitch = injectLocaleSwitch();
  private readonly localeStorage = useLocaleStorage();

  protected readonly locale = this.localeSwitch.locale;
  protected readonly setLocale = this.localeSwitch.setLocale;
  protected readonly getLocaleName = getLocaleName;

  private readonly storedLocale = injectBrowserValue(
    () => this.localeStorage.getLocale(),
    undefined
  );

  protected readonly facts = computed(() => {
    const { facts, nothingStored } = this.content();
    const locale = this.locale();

    return [
      { label: facts.locale, value: locale },
      { label: facts.ownName, value: getLocaleName(locale) },
      { label: facts.htmlLang, value: getLocaleLang(locale) },
      { label: facts.direction, value: getHTMLTextDir(locale) },
      { label: facts.stored, value: this.storedLocale() ?? nothingStored },
    ];
  });

  protected readonly visibleLocaleList = computed(() =>
    getVisibleLocales(
      localeMap(({ locale }) => locale),
      this.locale()
    )
  );

  /** The hreflang links of the page, built from its path without prefix. */
  protected readonly alternateLinks = computed(() => {
    const multilingualUrls = getMultilingualUrls('/');
    const { visibleLocales, hiddenCount } = this.visibleLocaleList();

    return [
      ...visibleLocales.map(
        (urlLocale) =>
          `<link rel="alternate" hreflang="${urlLocale}" href="${multilingualUrls[urlLocale]}" />`
      ),
      ...(hiddenCount > 0 ? [`<!-- + ${hiddenCount} locales -->`] : []),
    ].join('\n');
  });
}
