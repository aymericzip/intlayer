import { Button } from '@intlayer/design-system/button';
import { Bot } from '@intlayer/design-system/icons';
import { Modal } from '@intlayer/design-system/modal';
import { type FC, lazy, Suspense, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import {
  Skeleton,
  SkeletonGroup,
  SkeletonText,
} from '~/components/Skeleton/Skeleton';

const ChatBot = lazy(() =>
  import('~/components/ChatBot').then((module) => ({ default: module.ChatBot }))
);

/** First message of the assistant, over the question field. */
const ChatBotSkeleton: FC = () => (
  <SkeletonGroup className="flex size-full flex-col justify-between gap-6 p-6">
    <div className="flex gap-4">
      <Skeleton className="size-9 shrink-0 rounded-full" />
      <SkeletonText className="max-w-md" />
    </div>
    <Skeleton className="mx-auto h-24 w-full max-w-2xl rounded-2xl" />
  </SkeletonGroup>
);

export const ChatBotModal: FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  // `Modal` keeps its children mounted while closed, so the chat is created on
  // the first open and kept afterwards — unmounting on close would cut its exit
  // animation short.
  const [hasOpenedModal, setHasOpenedModal] = useState(false);
  const { button } = useIntlayer('chatbot-modal');

  const { track } = useTracker();

  const openModal = () => {
    track('chatbot_opened');
    setHasOpenedModal(true);
    setIsModalOpen(true);
  };

  return (
    <>
      <Modal
        isOpen={isModalOpen}
        size="xl"
        onClose={() => setIsModalOpen(false)}
        className="relative m-auto h-[calc(95vh-100px)] overflow-hidden"
        hasCloseButton
      >
        {hasOpenedModal && (
          <Suspense fallback={<ChatBotSkeleton />}>
            <ChatBot isActive={isModalOpen} />
          </Suspense>
        )}
      </Modal>
      <Button
        className="fixed! inset-e-5 bottom-5 z-50 rounded-full! hover:scale-110"
        size="icon-xl"
        onClick={openModal}
        label={button.label.value}
        aria-label={button.label.value}
        Icon={Bot}
      />
    </>
  );
};
