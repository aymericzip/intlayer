import type { MotionValue } from 'framer-motion';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ChangeReview } from './ChangeReview';
import { ChatPanel } from './ChatPanel';
import {
  type CheckoutProgress,
  getCell,
  MISSING_CELL_COUNT,
  type PreviewLocale,
  REVIEWED_SUBMIT,
  REWRITTEN_DELIVERY,
} from './checkoutContent';
import { ContentPanel } from './ContentPanel';
import { PagePreview } from './PagePreview';
import { StudioFrame, StudioView } from './StudioFrame';
import { TranslationGrid } from './TranslationGrid';
import { useStoryCount, useStoryReached } from './useStoryCount';

type TMSStudioProps = {
  /** Position in the steps of the TMS story, from 0 to 7. */
  position: MotionValue<number>;
};

/**
 * Studio rebuilt in HTML with sample data. Every state follows the position
 * of the story, so scrolling back undoes what was typed, filled or approved.
 */
export const TMSStudio: FC<TMSStudioProps> = ({ position }) => {
  const { chatRequest } = useIntlayer('studio-story-ui');
  const { locale } = useLocale();
  const previewLocale: PreviewLocale = locale === 'fr' ? 'fr' : 'en';
  const rewrittenDelivery = REWRITTEN_DELIVERY[previewLocale];

  // 1. The AI fills the empty cells
  const filledCount = useStoryCount(position, [0.45, 0.95], MISSING_CELL_COUNT);

  // 2. A reviewer retypes the button label
  const isReviewing = useStoryReached(position, 1.4);
  const reviewedLength = useStoryCount(
    position,
    [1.45, 1.95],
    REVIEWED_SUBMIT.length
  );

  // 3 and 4. A text is picked on the page, then rewritten
  const isEditorOpened = useStoryReached(position, 2.5);
  const isSelecting = useStoryReached(position, 2.75);
  const isPanelOpened = useStoryReached(position, 3.4);
  const rewrittenLength = useStoryCount(
    position,
    [3.5, 3.95],
    rewrittenDelivery.length
  );
  const isEditorClosed = useStoryReached(position, 4.5);

  // 5 to 7. The assistant prepares a change, applied once approved
  const requestLength = useStoryCount(
    position,
    [4.6, 4.95],
    chatRequest.value.length
  );
  const isRequestSent = useStoryReached(position, 5.35);
  const isReviewOpened = useStoryReached(position, 5.55);
  const isApproved = useStoryReached(position, 6.5);

  const progress: CheckoutProgress = {
    filledCount,
    reviewedLength,
    isDeliveryRewritten: isEditorClosed,
    isSubmitRenamed: isApproved,
    previewLocale,
  };
  const isEditorVisible = isEditorOpened && !isEditorClosed;
  const delivery =
    rewrittenLength > 0
      ? rewrittenDelivery.slice(0, rewrittenLength)
      : getCell('delivery', previewLocale, progress).text;

  const renderPanel = () => {
    if (isEditorClosed) {
      return (
        <ChatPanel
          typedLength={requestLength}
          isSent={isRequestSent}
          isApproved={isApproved}
        />
      );
    }
    return isPanelOpened ? <ContentPanel value={delivery} /> : undefined;
  };

  return (
    <StudioFrame
      activePage={isEditorVisible ? 'editor' : 'content'}
      panel={renderPanel()}
      dialog={<ChangeReview isOpen={isReviewOpened && !isApproved} />}
    >
      <StudioView isVisible={!isEditorVisible}>
        <TranslationGrid
          progress={progress}
          editedCell={
            isReviewing && !isEditorOpened
              ? { fieldKey: 'payment.submit', locale: 'fr' }
              : undefined
          }
        />
      </StudioView>
      <StudioView isVisible={isEditorVisible}>
        <PagePreview
          progress={progress}
          delivery={delivery}
          isSelecting={isSelecting && !isEditorClosed}
        />
      </StudioView>
    </StudioFrame>
  );
};
