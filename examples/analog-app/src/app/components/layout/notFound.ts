import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  effect,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  INTLAYER_TOKEN,
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
  getLocalizedUrl,
} from 'intlayer';
import { Header } from './header';

/**
 * The 404 page, in the language of the URL prefix: `/fr/about` answers in
 * French. Its route sets the 404 status and the `noindex` tag.
 */
@Component({
  selector: 'app-not-found',
  imports: [Header, IntlayerNodeComponent],
  template: `
    <app-header />

    <main
      class="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-7xl flex-col items-start justify-center gap-4 border-border px-6 py-24 sm:px-10 xl:border-x"
    >
      <p class="font-mono text-sm text-accent">404</p>
      <h1 class="text-3xl font-semibold tracking-tight text-balance">
        <intlayer-node [node]="content().notFound.title" />
      </h1>
      <p class="max-w-prose text-neutral">
        <intlayer-node [node]="content().notFound.description" />
      </p>
      <a
        [href]="showcaseUrl()"
        class="mt-2 inline-flex h-9 items-center rounded-full border border-border px-4 text-sm transition-colors hover:bg-card-hover"
      >
        <intlayer-node [node]="content().notFound.backHome" />
      </a>
    </main>
  `,
  host: { class: 'block min-h-screen' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  protected readonly content = useIntlayer('showcase');
  private readonly locale = useLocale().locale;

  protected readonly showcaseUrl = computed(() =>
    getLocalizedUrl('/', this.locale())
  );

  constructor() {
    const document = inject(DOCUMENT);

    // The locale of the URL prefix, before the header reads its content
    inject(INTLAYER_TOKEN).setLocale(
      getLocaleFromPath(inject(Router).url) ?? defaultLocale
    );

    effect(() => {
      document.documentElement.lang = getLocaleLang(this.locale());
      document.documentElement.dir = getHTMLTextDir(this.locale());
    });
  }
}
