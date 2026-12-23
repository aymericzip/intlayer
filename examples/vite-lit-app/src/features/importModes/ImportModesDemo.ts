import { getIntlayer, getLocaleName, localeMap } from 'intlayer';
import { html, nothing, type TemplateResult } from 'lit';
import { useIntlayer, useLocale } from 'lit-intlayer';
import { customElement, property, state } from 'lit/decorators.js';
import { inlineCode } from '../../components/ui/InlineCode';
import { notice } from '../../components/ui/Notice';
import { panel } from '../../components/ui/Panel';
import { ShowcaseElement } from '../../components/ui/ShowcaseElement';
import { getVisibleLocales } from '../../components/ui/visibleLocales';
import {
  DictionaryRequestsController,
  type RequestMatcher,
} from './DictionaryRequestsController';

/**
 * In production, the dynamic dictionaries a page renders are grouped into one
 * chunk per locale (`intlayer-<entry>-<locale>-<hash>.js`).
 */
const GROUPED_LOCALE_CHUNK = /\/intlayer-[^/]+-[a-z]{2}(-[A-Z]{2})?-[^/]+\.js$/;

const REQUEST_MATCHERS = {
  'import-mode-static': (path) => path.includes('import-mode-static'),
  'import-mode-dynamic': (path) =>
    path.includes('import-mode-dynamic') ||
    (GROUPED_LOCALE_CHUNK.test(path) && !path.includes('import-mode-fetch')),
  'import-mode-fetch': (path) => path.includes('import-mode-fetch'),
} satisfies Record<string, RequestMatcher>;

type ModeDictionaryKey = keyof typeof REQUEST_MATCHERS;

/** Network requests made for one dictionary. */
@customElement('dictionary-requests')
export class DictionaryRequests extends ShowcaseElement {
  @property({ attribute: 'dictionary-key' })
  dictionaryKey: ModeDictionaryKey = 'import-mode-static';

  private readonly content = useIntlayer('import-modes-card').observe(this);

  private readonly requests = new DictionaryRequestsController(this, (path) =>
    REQUEST_MATCHERS[this.dictionaryKey](path)
  );

  protected override render(): TemplateResult {
    const { requests, noRequest } = this.content;
    const { paths } = this.requests;

    return html`<div class="mt-4 border-t border-border pt-3">
      <div class="mb-1.5 text-xs text-neutral">${requests}</div>
      ${
        paths.length === 0
          ? html`<div class="text-xs text-neutral">${noRequest}</div>`
          : html`<ul dir="ltr" class="space-y-1 font-mono text-xs">
              ${paths.map(
                (path) => html`<li class="wrap-break-word">GET ${path}</li>`
              )}
            </ul>`
      }
    </div>`;
  }
}

/**
 * The three import modes side by side, with the requests each one makes.
 *
 * `useIntlayer` is the same call in every mode: only the build differs.
 */
@customElement('import-modes-demo')
export class ImportModesDemo extends ShowcaseElement {
  private readonly content = useIntlayer('import-modes-card').observe(this);

  private readonly staticContent =
    useIntlayer('import-mode-static').observe(this);

  private readonly dynamicContent = useIntlayer('import-mode-dynamic').observe(
    this
  );

  private readonly fetchContent =
    useIntlayer('import-mode-fetch').observe(this);

  private readonly locale = useLocale(this);

  /** Description loaded by `await getIntlayer()` from a button. */
  @state() private loadedDescription?: string;

  private renderModePanel(
    mode: string,
    dictionaryKey: ModeDictionaryKey,
    description: unknown
  ): TemplateResult {
    // The proxy renders '' until the content of a dynamic or fetch read lands
    const isLoading = String(description) === '';

    return panel(
      { title: inlineCode(`importMode: '${mode}'`, 'typescript') },
      html`<p class="text-sm" aria-busy=${isLoading ? 'true' : 'false'}>
          ${
            isLoading
              ? html`<span class="text-neutral">${this.content.loading}</span>`
              : description
          }
        </p>
        <dictionary-requests
          dictionary-key=${dictionaryKey}
        ></dictionary-requests>`
    );
  }

  /** Loads a dictionary from an event handler, for any locale. */
  private renderOutsideComponent(): TemplateResult {
    const { content } = this;
    const { visibleLocales } = getVisibleLocales(
      localeMap(({ locale }) => locale),
      this.locale.locale
    );

    return panel(
      { title: content.outsideTitle },
      html`<p class="mb-3 text-sm text-neutral">
          ${content.outsideDescription}
        </p>
        <div class="flex flex-wrap gap-2">
          ${visibleLocales.map(
            (locale) =>
              html`<button
                type="button"
                @click=${async () => {
                  const { description } = await getIntlayer(
                    'import-mode-dynamic',
                    locale
                  );
                  this.loadedDescription = String(description);
                }}
                class="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-card-hover"
              >
                ${content.load} ${getLocaleName(locale)}
              </button>`
          )}
        </div>
        ${
          this.loadedDescription
            ? html`<p class="mt-3 rounded-lg bg-background px-4 py-3 text-sm">
                ${this.loadedDescription}
              </p>`
            : nothing
        }`
    );
  }

  protected override render(): TemplateResult {
    return html`<div class="flex flex-col gap-4">
      ${
        import.meta.env.DEV
          ? notice('warning', this.content.devNotice)
          : nothing
      }
      <div class="grid gap-4 lg:grid-cols-3">
        ${this.renderModePanel(
          'static',
          'import-mode-static',
          this.staticContent.description
        )}
        ${this.renderModePanel(
          'dynamic',
          'import-mode-dynamic',
          this.dynamicContent.description
        )}
        ${this.renderModePanel(
          'fetch',
          'import-mode-fetch',
          this.fetchContent.description
        )}
      </div>
      ${this.renderOutsideComponent()}
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'dictionary-requests': DictionaryRequests;
    'import-modes-demo': ImportModesDemo;
  }
}
