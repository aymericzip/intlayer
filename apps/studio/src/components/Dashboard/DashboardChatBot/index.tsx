import type { ChangeApproval } from '@intlayer/backend-contract/ai';
import { useChat, useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { MessageSquare } from '@intlayer/design-system/icons';
import { PopoverStatic } from '@intlayer/design-system/popover';
import { useQueryClient } from '@tanstack/react-query';
import { type FC, useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useIntlayer } from 'react-intlayer';
import { FormSection } from '#components/ChatBot/FormSection';
import { isUnauthenticatedRateLimitError } from '#components/ChatBot/isUnauthenticatedRateLimitError';
import {
  type ChatCompletionRequestMessage,
  MessagesList,
} from '#components/ChatBot/MessagesList';
import { RateLimitNotice } from '#components/ChatBot/RateLimitNotice';
import {
  DashboardRightPanelId,
  useDashboardRightPanel,
  useDashboardRightPanelContainer,
  useRegisterDashboardRightPanel,
} from '#hooks/useDashboardRightPanel';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { ChangeApprovalModal } from './ChangeApprovalModal';

const uuid = () => Math.random().toString(36).slice(2);

const DRAWER_ID = DashboardRightPanelId.Chat;
const STORE_KEY = 'dashboard-chat-discussion-store';

type ChatResult = {
  response: string;
};

type DiscussionStore = {
  discussionId: string;
  storedPrompt: ChatCompletionRequestMessage[];
};

export const DashboardChatBot: FC = () => {
  const {
    firstMessage: firstMessageContent,
    firstMessageWithName,
    openAiAssistant,
    aiAssistant,
    changeApproved,
    changeDeclined,
  } = useIntlayer('dashboard-chat-bot');
  const { session } = useSession();
  const { mutate: sendChat, isPending } = useChat();
  const { toggle: togglePanel, isOpen: checkIsOpen } = useDashboardRightPanel();
  useRegisterDashboardRightPanel(DRAWER_ID);
  const isOpen = checkIsOpen(DRAWER_ID);
  const portalTarget = useDashboardRightPanelContainer();

  const [hasReachedRateLimit, setHasReachedRateLimit] = useState(false);
  const [currentResponse, setCurrentResponse] = useState('');
  const [pendingApproval, setPendingApproval] = useState<ChangeApproval | null>(
    null
  );
  const navigate = useLocalizedNavigate();
  const queryClient = useQueryClient();

  const firstName = session?.user?.name?.trim().split(/\s+/)[0];

  const firstMessage: ChatCompletionRequestMessage = {
    role: 'system',
    content: firstName
      ? firstMessageWithName({ name: firstName }).value
      : firstMessageContent.value,
  };

  // One discussion per account: several can sign in on the same browser
  const [discussion, setDiscussion] = usePersistedStore<
    DiscussionStore | undefined
  >(`${STORE_KEY}:${session?.user?.id ?? 'anonymous'}`);
  const [, , , clearSharedDiscussion] = usePersistedStore(STORE_KEY);

  const handleAction = useCallback(
    (action: { type: string; path?: string; approval?: ChangeApproval }) => {
      if (action.type === 'navigate' && action.path) {
        navigate({ to: action.path as any });
      } else if (action.type === 'invalidate_queries') {
        queryClient.invalidateQueries();
      } else if (action.type === 'request_approval' && action.approval) {
        setPendingApproval(action.approval);
      }
    },
    [navigate, queryClient]
  );

  const handleAskNewQuestion = (
    newQuestion: string,
    approval?: ChangeApproval
  ) => {
    setCurrentResponse('');
    setPendingApproval(null);

    const newDiscussionId = discussion?.discussionId ?? uuid();
    const currentStoredPrompt = discussion?.storedPrompt ?? [];

    setDiscussion((prevDiscussion) => {
      const prevStoredPrompt = prevDiscussion?.storedPrompt ?? [];
      return {
        ...prevDiscussion,
        discussionId: newDiscussionId,
        storedPrompt: [
          ...prevStoredPrompt,
          {
            role: 'user' as const,
            content: newQuestion,
            timestamp: new Date(),
          },
        ],
      } as DiscussionStore;
    });

    const newMessages: ChatCompletionRequestMessage[] = [
      ...currentStoredPrompt,
      {
        role: 'user' as const,
        content: newQuestion,
      },
    ];

    (sendChat as any)(
      {
        messages: newMessages,
        discussionId: newDiscussionId,
        ...(approval && {
          approvedChange: {
            tool: approval.tool,
            input: approval.input,
            scope: approval.scope,
          },
        }),
        onMessage: (chunk: string) =>
          setCurrentResponse((prev) => prev + chunk),
        onAction: handleAction,
        onDone: (response: ChatResult) => {
          if (!response?.response) return;

          setDiscussion((prevDiscussion) => ({
            ...prevDiscussion,
            discussionId: prevDiscussion?.discussionId ?? newDiscussionId,
            storedPrompt: [
              ...(prevDiscussion?.storedPrompt ?? []),
              {
                role: 'assistant' as const,
                content: response.response,
                timestamp: new Date(),
              },
            ],
          }));
          setCurrentResponse('');
        },
      },
      {
        onSuccess: () => setHasReachedRateLimit(false),
        onError: (error: unknown) => {
          setCurrentResponse('');
          setPendingApproval(null);
          setHasReachedRateLimit(isUnauthenticatedRateLimitError(error));
        },
      }
    );
  };

  /** Recorded in the discussion only: the model reads it with the next question. */
  const handleDecline = () => {
    setPendingApproval(null);
    setDiscussion((prevDiscussion) => ({
      discussionId: prevDiscussion?.discussionId ?? uuid(),
      storedPrompt: [
        ...(prevDiscussion?.storedPrompt ?? []),
        {
          role: 'user' as const,
          content: changeDeclined.value,
          timestamp: new Date(),
        },
      ],
    }));
  };

  const handleClear = () => {
    setPendingApproval(null);
    setDiscussion(() => ({
      discussionId: uuid(),
      storedPrompt: [],
    }));
    setCurrentResponse('');
  };

  // Drops the discussion stored before it was tied to an account
  useEffect(() => clearSharedDiscussion(), [clearSharedDiscussion]);

  return (
    <>
      <PopoverStatic identifier={DRAWER_ID}>
        <Button
          onClick={() => togglePanel(DRAWER_ID)}
          type="button"
          variant="hoverable"
          label={openAiAssistant.value}
          Icon={MessageSquare}
          size="icon-lg"
          isActive={isOpen}
        />
        <PopoverStatic.Detail identifier={DRAWER_ID} xAlign="end">
          <span className="flex gap-4 py-2 ps-4 pe-2 text-sm text-nowrap text-text">
            {aiAssistant}
          </span>
        </PopoverStatic.Detail>
      </PopoverStatic>

      <ChangeApprovalModal
        // The assistant finishes its answer before the user decides
        approval={isPending ? null : pendingApproval}
        onApprove={() => {
          if (!pendingApproval) return;
          handleAskNewQuestion(changeApproved.value, pendingApproval);
        }}
        onDecline={handleDecline}
      />

      {isOpen &&
        portalTarget &&
        createPortal(
          <div className="flex size-full flex-col items-center justify-between overflow-auto">
            <div className="relative flex size-full flex-auto">
              <div className="absolute inset-0 size-full">
                <MessagesList
                  storedPrompt={[
                    firstMessage,
                    ...(discussion?.storedPrompt ?? []),
                    ...(currentResponse
                      ? [
                          {
                            role: 'assistant' as const,
                            content: currentResponse,
                          },
                        ]
                      : []),
                  ]}
                  isLoading={isPending}
                />
              </div>
            </div>
            <div className="w-full flex-1">
              {hasReachedRateLimit && <RateLimitNotice />}
              <FormSection
                askNewQuestion={(question) => handleAskNewQuestion(question)}
                clear={handleClear}
                nbMessages={(discussion?.storedPrompt ?? []).length}
                userMessages={(discussion?.storedPrompt ?? [])
                  .filter((msg) => msg.role === 'user')
                  .map((msg) => msg.content as string)}
                isActive={isOpen}
              />
            </div>
          </div>,
          portalTarget
        )}
    </>
  );
};
