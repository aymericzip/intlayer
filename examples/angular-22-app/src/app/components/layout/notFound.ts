import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink, type UrlSegment } from '@angular/router';
import {
  INTLAYER_TOKEN,
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
import {
  defaultLocale,
  getLocaleFromPath,
  getLocalizedUrl,
  type LocalesValues,
} from 'intlayer';
import { injectNotFoundHead } from '../../utils/injectNotFoundHead';
import { Header } from './header';

/** Locale of the URL prefix: `/fr/nope` → `fr`, `/nope` → English. */
const getUrlLocale = (segments: UrlSegment[]): LocalesValues =>
  getLocaleFromPath(`/${segments.map(({ path }) => path).join('/')}`) ??
  defaultLocale;

/**
 * The 404 page, in the language of the URL prefix: `/fr/nope` answers in
 * French. Its head is `noindex`; its link goes back to the home page of that
 * locale.
 */
@Component({
  selector: 'app-not-found',
  imports: [Header, IntlayerNodeComponent, RouterLink],
  template: `
    <app-header />

    <main class="grid flex-1 place-items-center px-6 py-16 text-center">
      <div>
        <p class="font-mono text-xs text-neutral">404</p>
        <h1 class="mt-4 text-4xl font-medium tracking-[-0.02em]">
          <intlayer-node [node]="content().title" />
        </h1>
        <p class="mt-5 text-neutral">
          <intlayer-node [node]="content().description" />
        </p>
        <a
          [routerLink]="homeUrl()"
          class="mt-8 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 active:scale-[0.98]"
        >
          <intlayer-node [node]="content().backHome" />
        </a>
      </div>
    </main>
  `,
  host: { class: 'flex min-h-screen flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  protected readonly content = useIntlayer('not-found');
  private readonly locale = useLocale().locale;

  protected readonly homeUrl = computed(() =>
    getLocalizedUrl('/', this.locale())
  );

  constructor() {
    const intlayer = inject(INTLAYER_TOKEN);

    // The locale of the URL prefix, before the header reads its content. The
    // router reuses this component from `/fr/nope` to `/es/nope` (back and
    // forward): the locale follows the URL.
    inject(ActivatedRoute)
      .url.pipe(takeUntilDestroyed())
      .subscribe((segments) => intlayer.setLocale(getUrlLocale(segments)));

    injectNotFoundHead(this.locale);
  }
}
