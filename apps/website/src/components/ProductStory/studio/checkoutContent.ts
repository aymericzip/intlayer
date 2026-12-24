/** Languages of the sample project, one column each. */
export const SAMPLE_LOCALES = ['en', 'fr', 'de', 'ja'] as const;

export type SampleLocale = (typeof SAMPLE_LOCALES)[number];

/** Language left out on phones, for larger columns. */
export const PHONE_HIDDEN_LOCALE: SampleLocale = 'de';

type SampleField = {
  key: string;
  label: string;
  /** Group the field belongs to. */
  group?: string;
  values: Record<SampleLocale, string>;
};

/** Texts of the sample checkout page, once every language is filled. */
export const CHECKOUT_FIELDS = [
  {
    key: 'title',
    label: 'Title',
    values: {
      en: 'Your cart',
      fr: 'Votre panier',
      de: 'Dein Warenkorb',
      ja: 'カート',
    },
  },
  {
    key: 'delivery',
    label: 'Delivery',
    values: {
      en: 'Arriving tomorrow',
      fr: 'Livré demain',
      de: 'Lieferung morgen',
      ja: '明日お届け',
    },
  },
  {
    key: 'promo.label',
    label: 'Label',
    group: 'Promo',
    values: {
      en: 'Promo code',
      fr: 'Code promo',
      de: 'Gutscheincode',
      ja: 'プロモコード',
    },
  },
  {
    key: 'promo.apply',
    label: 'Apply',
    group: 'Promo',
    values: { en: 'Apply', fr: 'Appliquer', de: 'Anwenden', ja: '適用' },
  },
  {
    key: 'payment.title',
    label: 'Title',
    group: 'Payment',
    values: { en: 'Payment', fr: 'Paiement', de: 'Zahlung', ja: 'お支払い' },
  },
  {
    key: 'payment.secure',
    label: 'Secure',
    group: 'Payment',
    values: {
      en: 'Encrypted payment',
      fr: 'Paiement chiffré',
      de: 'Verschlüsselt',
      ja: '暗号化されます',
    },
  },
  {
    key: 'payment.submit',
    label: 'Submit',
    group: 'Payment',
    values: {
      en: 'Check out',
      fr: 'Commander',
      de: 'Zur Kasse',
      ja: '購入手続きへ',
    },
  },
] as const satisfies readonly SampleField[];

export type FieldKey = (typeof CHECKOUT_FIELDS)[number]['key'];

/** Texts left out of the grid on phones, for larger rows. */
export const PHONE_HIDDEN_FIELDS: readonly FieldKey[] = [
  'payment.title',
  'payment.secure',
];

/** Texts typed over the ones of the project, by cell. */
export type CheckoutEdits = Partial<Record<string, string>>;

export const toCellKey = (fieldKey: FieldKey, locale: SampleLocale) =>
  `${fieldKey}:${locale}`;

/** Cells empty at first, in the order the AI fills them. */
const MISSING_CELLS: readonly string[] = [
  toCellKey('promo.apply', 'de'),
  toCellKey('payment.secure', 'de'),
  ...CHECKOUT_FIELDS.map(({ key }) => toCellKey(key, 'ja')),
];

export const MISSING_CELL_COUNT = MISSING_CELLS.length;

/** French button label the reviewer types over `Commander`. */
export const REVIEWED_SUBMIT = 'Passer la commande';

/** Button label the assistant writes in every language. */
export const RENAMED_SUBMIT: Record<SampleLocale, string> = {
  en: 'Pay now',
  fr: 'Payer',
  de: 'Jetzt bezahlen',
  ja: '支払う',
};

/** Delivery text rewritten in the visual editor. */
export const REWRITTEN_DELIVERY = {
  en: 'Arriving tomorrow before 1 pm',
  fr: 'Livré demain avant 13 h',
} as const satisfies Partial<Record<SampleLocale, string>>;

/** Language of the previewed page. */
export type PreviewLocale = keyof typeof REWRITTEN_DELIVERY;

/** How far the sample project has been edited. */
export type CheckoutProgress = {
  filledCount: number;
  /** Characters of `REVIEWED_SUBMIT` typed so far. */
  reviewedLength: number;
  isDeliveryRewritten: boolean;
  isSubmitRenamed: boolean;
  previewLocale: PreviewLocale;
  edits?: CheckoutEdits;
};

/**
 * Delivery text while the story types it over the previous one.
 *
 * @param locale - Language of the page.
 * @param length - Characters typed so far.
 */
export const getTypedDelivery = (
  locale: PreviewLocale,
  length: number
): CheckoutEdits | undefined =>
  length === 0
    ? undefined
    : {
        [toCellKey('delivery', locale)]: REWRITTEN_DELIVERY[locale].slice(
          0,
          length
        ),
      };

/**
 * Drops the edits of a field, in every language.
 *
 * @param edits - Texts typed so far.
 * @param fieldKey - Field to restore.
 */
export const removeFieldEdits = (
  edits: CheckoutEdits | undefined,
  fieldKey: FieldKey
): CheckoutEdits =>
  Object.fromEntries(
    Object.entries(edits ?? {}).filter(
      ([cellKey]) => !cellKey.startsWith(`${fieldKey}:`)
    )
  );

export type CellStatus = 'missing' | 'ai' | 'edited' | 'done';

/** Text of the French button while the reviewer types. */
const getReviewedSubmit = (reviewedLength: number): string | undefined =>
  reviewedLength > 0 ? REVIEWED_SUBMIT.slice(0, reviewedLength) : undefined;

/** Button label of a language before the assistant renames it. */
export const getSubmitBeforeRename = (locale: SampleLocale): string => {
  if (locale === 'fr') return REVIEWED_SUBMIT;
  return CHECKOUT_FIELDS.find(({ key }) => key === 'payment.submit')!.values[
    locale
  ];
};

/**
 * Text and status of one cell of the translation grid.
 *
 * @param fieldKey - Row of the grid.
 * @param locale - Column of the grid.
 * @param progress - How far the project has been edited.
 */
export const getCell = (
  fieldKey: FieldKey,
  locale: SampleLocale,
  progress: CheckoutProgress
): { text: string; status: CellStatus } => {
  const { values } = CHECKOUT_FIELDS.find(({ key }) => key === fieldKey)!;

  const edit = progress.edits?.[toCellKey(fieldKey, locale)];

  if (edit !== undefined) {
    return { text: edit, status: edit === '' ? 'missing' : 'edited' };
  }

  if (fieldKey === 'payment.submit') {
    if (progress.isSubmitRenamed) {
      return { text: RENAMED_SUBMIT[locale], status: 'done' };
    }

    const reviewed = getReviewedSubmit(progress.reviewedLength);
    if (locale === 'fr' && reviewed)
      return { text: reviewed, status: 'edited' };
  }

  if (
    fieldKey === 'delivery' &&
    locale === progress.previewLocale &&
    progress.isDeliveryRewritten
  ) {
    return {
      text: REWRITTEN_DELIVERY[progress.previewLocale],
      status: 'edited',
    };
  }

  const missingIndex = MISSING_CELLS.indexOf(toCellKey(fieldKey, locale));
  if (missingIndex === -1) return { text: values[locale], status: 'done' };
  if (missingIndex >= progress.filledCount) {
    return { text: '', status: 'missing' };
  }

  return { text: values[locale], status: 'ai' };
};

/**
 * Number of cells of the grid in a status.
 *
 * @param status - Status to count.
 * @param progress - How far the project has been edited.
 */
export const countCells = (
  status: CellStatus,
  progress: CheckoutProgress
): number =>
  CHECKOUT_FIELDS.flatMap(({ key }) =>
    SAMPLE_LOCALES.map((locale) => getCell(key, locale, progress).status)
  ).filter((cellStatus) => cellStatus === status).length;
