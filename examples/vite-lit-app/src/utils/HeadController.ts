import type { LocalesValues } from 'intlayer';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { getIntlayerClient } from 'lit-intlayer';
import { applyHead } from './applyHead';
import { getShowcaseHead, type ShowcaseHead } from './getShowcaseHead';

/**
 * Keeps the localized `<head>` of the page in sync with the locale, and with
 * the view after each update of the host: `getHead` returns the head of the
 * view it renders (the showcase, or the 404 page).
 */
export class HeadController implements ReactiveController {
  private unsubscribe?: () => void;

  /** Title last written, to skip the updates that keep the same head. */
  private appliedTitle?: string;

  private readonly getHead: (locale: LocalesValues) => ShowcaseHead;

  constructor(
    host: ReactiveControllerHost,
    getHead: (locale: LocalesValues) => ShowcaseHead = getShowcaseHead
  ) {
    this.getHead = getHead;
    host.addController(this);
  }

  private readonly apply = (locale: LocalesValues): void => {
    this.appliedTitle = this.getHead(locale).title;
    applyHead(locale, this.getHead);
  };

  hostConnected(): void {
    const client = getIntlayerClient();

    this.apply(client.locale);
    this.unsubscribe = client.subscribe(this.apply);
  }

  hostUpdated(): void {
    const { locale } = getIntlayerClient();

    if (this.getHead(locale).title !== this.appliedTitle) this.apply(locale);
  }

  hostDisconnected(): void {
    this.unsubscribe?.();
  }
}
