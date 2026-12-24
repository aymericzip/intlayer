import { Button } from '@intlayer/design-system/button';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  getSubmitBeforeRename,
  PHONE_HIDDEN_LOCALE,
  RENAMED_SUBMIT,
  SAMPLE_LOCALES,
} from './checkoutContent';
import { StudioDialog } from './StudioDialog';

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

type ChangeReviewProps = {
  isOpen: boolean;
  onApprove: () => void;
  onDecline: () => void;
};

/** Change prepared by the assistant, waiting for the approval of the user. */
export const ChangeReview: FC<ChangeReviewProps> = ({
  isOpen,
  onApprove,
  onDecline,
}) => {
  const { reviewTitle, reviewSummary, approveLabel, declineLabel } =
    useIntlayer('studio-story-ui');

  return (
    <StudioDialog isOpen={isOpen}>
      <span className="text-lg font-medium">{reviewTitle}</span>
      <span className="text-muted-foreground">{reviewSummary}</span>
      <span
        dir="ltr"
        className="flex flex-col overflow-hidden rounded-xl border border-neutral/20 py-2 font-mono text-xs leading-6"
      >
        {DIFF_LINES.map(({ sign, locale, text }) => (
          <span
            key={`${sign}${locale}`}
            className={cn(
              'px-4',
              sign === '+' ? 'bg-success/15' : 'bg-error/15',
              locale === PHONE_HIDDEN_LOCALE && 'max-md:hidden'
            )}
          >
            {sign} "{locale}": "{text}"
          </span>
        ))}
      </span>
      <span className="flex justify-end gap-2">
        <Button
          label={declineLabel.value}
          onClick={onDecline}
          variant="outline"
          color="text"
          size="md"
        >
          {declineLabel}
        </Button>
        <Button
          label={approveLabel.value}
          onClick={onApprove}
          color="text"
          size="md"
        >
          {approveLabel}
        </Button>
      </span>
    </StudioDialog>
  );
};
