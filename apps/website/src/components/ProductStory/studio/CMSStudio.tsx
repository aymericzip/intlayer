import type { MotionValue } from 'framer-motion';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import {
  getTypedDelivery,
  MISSING_CELL_COUNT,
  type PreviewLocale,
  REVIEWED_SUBMIT,
  REWRITTEN_DELIVERY,
} from './checkoutContent';
import { type CheckoutScene, CheckoutStudio } from './CheckoutStudio';
import { useStoryCount, useStoryReached } from './useStoryCount';

type CMSStudioProps = {
  /** Position in the steps of the CMS story, from 0 to 7. */
  position: MotionValue<number>;
};

/**
 * Studio rebuilt in HTML with sample data, following the CMS story: a content
 * is found, rewritten on the page, translated, then published.
 */
export const CMSStudio: FC<CMSStudioProps> = ({ position }) => {
  const { chatRequest, articleSource } = useIntlayer('studio-story-ui');
  const { locale } = useLocale();
  const previewLocale: PreviewLocale = locale === 'fr' ? 'fr' : 'en';

  // 0. The entry to change is found in the list
  const isEntryActive = useStoryReached(position, 0.25);

  // 1 and 2. A text is picked on the page, then rewritten
  const isEditorOpened = useStoryReached(position, 0.5);
  const isSelecting = useStoryReached(position, 0.75);
  const isPanelOpened = useStoryReached(position, 1.4);
  const rewrittenLength = useStoryCount(
    position,
    [1.5, 1.95],
    REWRITTEN_DELIVERY[previewLocale].length
  );

  // 3. The other languages are filled
  const isGridOpened = useStoryReached(position, 2.5);
  const filledCount = useStoryCount(position, [2.6, 2.95], MISSING_CELL_COUNT);

  // 4. An article is written
  const isArticleOpened = useStoryReached(position, 3.5);
  const articleLength = useStoryCount(
    position,
    [3.55, 3.95],
    articleSource.value.length
  );

  // 5 and 6. The assistant prepares a change
  const isChatOpened = useStoryReached(position, 4.5);
  const requestLength = useStoryCount(
    position,
    [4.6, 4.95],
    chatRequest.value.length
  );
  const isRequestSent = useStoryReached(position, 5.35);
  const isReviewOpened = useStoryReached(position, 5.55);

  // 7. Once approved, the site shows it
  const isPublished = useStoryReached(position, 6.5);

  const getView = (): CheckoutScene['view'] => {
    if (isPublished) return 'page';
    if (isChatOpened) return 'grid';
    if (isArticleOpened) return 'article';
    if (isGridOpened) return 'grid';
    return isEditorOpened ? 'page' : 'list';
  };
  const getPanel = (): CheckoutScene['panel'] => {
    if (isPublished) return 'none';
    if (isChatOpened) return 'chat';
    return isPanelOpened && !isGridOpened ? 'content' : 'none';
  };
  const isPointing = isSelecting && !isGridOpened;

  return (
    <CheckoutStudio
      position={position}
      scene={{
        view: getView(),
        panel: getPanel(),
        progress: {
          filledCount,
          reviewedLength: REVIEWED_SUBMIT.length,
          isDeliveryRewritten: isGridOpened,
          isSubmitRenamed: isPublished,
          previewLocale,
          edits: isGridOpened
            ? undefined
            : getTypedDelivery(previewLocale, rewrittenLength),
        },
        selectedField: isPointing ? 'delivery' : undefined,
        isPointing,
        activeEntry: isEntryActive ? 'checkout' : undefined,
        articleSource: isArticleOpened
          ? articleSource.value.slice(0, articleLength)
          : articleSource.value,
        requestLength,
        isRequestSent,
        isReviewOpened,
        isApproved: isPublished,
        isPublished,
      }}
    />
  );
};
