/** One locale of the sample interface shown by the TMS concepts. */
export type LocaleSample = {
  locale: string;
  isRightToLeft?: boolean;
  /** Cart title, delivery line and button: the three bars of the logo. */
  lines: readonly [title: string, detail: string, action: string];
  /** Call to action used by the "one string" scene. */
  callToAction: string;
};

export const LOCALE_SAMPLES: readonly LocaleSample[] = [
  {
    locale: 'en',
    lines: ['Your cart', '2 items, arriving tomorrow', 'Check out'],
    callToAction: 'Start for free',
  },
  {
    locale: 'fr',
    lines: ['Votre panier', '2 articles, livrés demain', 'Commander'],
    callToAction: 'Commencer gratuitement',
  },
  {
    locale: 'de',
    lines: ['Warenkorb', '2 Artikel, Lieferung morgen', 'Zur Kasse'],
    callToAction: 'Kostenlos starten',
  },
  {
    locale: 'es',
    lines: ['Tu carrito', '2 artículos, llegan mañana', 'Pagar'],
    callToAction: 'Empezar gratis',
  },
  {
    locale: 'ar',
    isRightToLeft: true,
    lines: ['سلة التسوق', 'منتجان، التوصيل غدًا', 'إتمام الشراء'],
    callToAction: 'ابدأ مجانًا',
  },
  {
    locale: 'ja',
    lines: ['カート', '2点、明日お届け', '購入手続きへ'],
    callToAction: '無料で始める',
  },
];
