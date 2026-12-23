import {
  CLI_LOCALE_NAMES,
  TARGET_LOCALES,
  type TargetLocale,
} from '~/components/TranslationLandingPage/bookingSample';
import { getTranslationRun } from '~/components/TranslationLandingPage/translationRun';

export const CHECK_COMMANDS = ['test', 'fill'] as const;

export type CheckCommand = (typeof CHECK_COMMANDS)[number];

const RESET = '\x1b[0m';
const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[38;5;3m';
const GREY = '\x1b[90m';

/** Languages without the texts of the component added last. */
const MISSING_TARGETS = ['ja', 'ar'] as const satisfies readonly TargetLocale[];

const LOCALES = (['en', ...TARGET_LOCALES] as const).map(
  (locale) => CLI_LOCALE_NAMES[locale]
);
const MISSING_LOCALES = MISSING_TARGETS.map(
  (locale) => CLI_LOCALE_NAMES[locale]
);

const paint = (color: string, texts: readonly string[]): string =>
  texts.map((text) => `${color}${text}${RESET}`).join(', ');

/**
 * Lines printed by `intlayer test`, in the colours of the CLI.
 *
 * @param isFilled - Whether `intlayer fill` has run before.
 */
export const getTestOutput = (isFilled: boolean): string[] => {
  const color = isFilled ? GREEN : RED;
  const missingLocales = isFilled ? ['-'] : MISSING_LOCALES;
  const missingCount = isFilled ? 0 : MISSING_LOCALES.length;

  return [
    'Missing translations:',
    ...(isFilled
      ? []
      : [
          ` - ${YELLOW}order-summary${RESET} - ${paint(RED, MISSING_LOCALES)} - ${GREY}src/orderSummary.content.ts${RESET}`,
        ]),
    `Locales: ${paint(GREEN, LOCALES)}`,
    `Required locales: ${paint(GREEN, LOCALES)}`,
    `Missing locales: ${paint(color, missingLocales)}`,
    `Missing required locales: ${paint(color, missingLocales)}`,
    `Total missing locales: ${paint(color, [`${missingCount}`])}`,
    `Total missing required locales: ${paint(color, [`${missingCount}`])}`,
  ];
};

/** Lines printed by `intlayer fill` for the missing translations. */
export const FILL_OUTPUT = getTranslationRun({
  subject: 'content',
  locales: MISSING_TARGETS,
  provider: 'intlayer',
}).output.map((line) =>
  line
    .replaceAll('booking-card', 'order-summary')
    .replaceAll('bookingCard', 'orderSummary')
);
