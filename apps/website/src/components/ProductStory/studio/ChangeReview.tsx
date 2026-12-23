import { Button } from '@intlayer/design-system/button';
import { AnimatePresence, m } from 'framer-motion';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  getSubmitBeforeRename,
  RENAMED_SUBMIT,
  SAMPLE_LOCALES,
} from './checkoutContent';

const DIFF_LINES = [
  ...SAMPLE_LOCALES.map((locale) => ({
    sign: '-',
    locale,
    text: getSubmitBeforeRename(locale),
  })),
  ...SAMPLE_LOCALES.map((locale) => ({
    sign: '+',
    locale,
    text: RENAMED_SUBMIT[locale],
  })),
];

type ChangeReviewProps = { isOpen: boolean };

/** Change prepared by the assistant, waiting for the approval of the user. */
export const ChangeReview: FC<ChangeReviewProps> = ({ isOpen }) => {
  const { reviewTitle, reviewSummary, approveLabel, declineLabel } =
    useIntlayer('studio-story-ui');

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          className="absolute inset-0 z-10 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <m.div
            className="flex w-full max-w-xl flex-col gap-4 rounded-2xl border border-neutral/20 bg-card p-5 shadow-lg md:p-6"
            initial={{ y: 24, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-lg font-medium">{reviewTitle}</span>
            <span className="text-muted-foreground">{reviewSummary}</span>
            <span
              dir="ltr"
              className="flex flex-col overflow-hidden rounded-xl border border-neutral/20 py-2 font-mono text-xs leading-6"
            >
              {DIFF_LINES.map(({ sign, locale, text }) => (
                <span
                  key={`${sign}${locale}`}
                  className={
                    sign === '+' ? 'bg-success/15 px-4' : 'bg-error/15 px-4'
                  }
                >
                  {sign} "{locale}": "{text}"
                </span>
              ))}
            </span>
            <span className="flex justify-end gap-2">
              <Button
                label={declineLabel.value}
                variant="outline"
                color="text"
                size="md"
              >
                {declineLabel}
              </Button>
              <Button label={approveLabel.value} color="text" size="md">
                {approveLabel}
              </Button>
            </span>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
};
