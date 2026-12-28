// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen } from '@testing-library/dom';
import { createContext, useContext, type FC, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { DashboardChatBot } from './index';

const sendChat = vi.fn();
let userId = 'ada';
let userName: string | undefined;

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    firstMessage: { value: 'Hello' },
    firstMessageWithName: ({ name }: { name: string }) => ({
      value: `Hello ${name}`,
    }),
    openAiAssistant: { value: 'Open' },
    aiAssistant: 'Assistant',
    approvalTitle: 'Review',
    approve: { value: 'Approve' },
    decline: { value: 'Decline' },
    changeApproved: { value: 'Change approved.' },
    changeDeclined: { value: 'Change declined.' },
  }),
}));

vi.mock('@intlayer/design-system/api', () => ({
  useChat: () => ({ mutate: sendChat, isPending: false }),
  useSession: () => ({ session: { user: { id: userId, name: userName } } }),
}));

vi.mock('@intlayer/design-system/button', () => {
  const Button: FC<{ label: string; onClick: () => void }> = ({
    label,
    onClick,
  }) => (
    <button type="button" onClick={onClick}>
      {label}
    </button>
  );
  return { Button, MagneticButton: Button };
});

vi.mock('@intlayer/design-system/popover', () => {
  const PopoverStatic: FC<{ children: ReactNode }> & {
    Detail?: FC;
  } = ({ children }) => <div>{children}</div>;
  PopoverStatic.Detail = () => null;
  return { PopoverStatic };
});

vi.mock('@intlayer/design-system/modal', () => {
  const ModalContext = createContext<() => void>(() => {});
  return {
    Modal: ({
      isOpen,
      onClose,
      children,
    }: {
      isOpen: boolean;
      onClose: () => void;
      children: ReactNode;
    }) =>
      isOpen ? (
        <ModalContext.Provider value={onClose}>
          <dialog open>{children}</dialog>
        </ModalContext.Provider>
      ) : null,
    ModalActions: ({
      cancelLabel,
      children,
    }: {
      cancelLabel: string;
      children: ReactNode;
    }) => (
      <>
        <button type="button" onClick={useContext(ModalContext)}>
          {cancelLabel}
        </button>
        {children}
      </>
    ),
  };
});

vi.mock('@intlayer/design-system/mark-down-render', () => ({
  MarkdownRenderer: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));

vi.mock('#hooks/useLocalizedNavigate', () => ({
  useLocalizedNavigate: () => vi.fn(),
}));

vi.mock('#hooks/useDashboardRightPanel', () => ({
  DashboardRightPanelId: { Chat: 'chat' },
  useDashboardRightPanel: () => ({ toggle: vi.fn(), isOpen: () => true }),
  useDashboardRightPanelContainer: () => document.body,
  useRegisterDashboardRightPanel: vi.fn(),
}));

vi.mock('#components/ChatBot/MessagesList', () => ({
  MessagesList: ({ storedPrompt }: { storedPrompt: { content: string }[] }) => (
    <p data-testid="messages">
      {storedPrompt.map(({ content }) => content).join('|')}
    </p>
  ),
}));

vi.mock('#components/ChatBot/FormSection', () => ({
  FormSection: ({
    askNewQuestion,
  }: {
    askNewQuestion: (question: string) => void;
  }) => (
    <button type="button" onClick={() => askNewQuestion('Rename the button')}>
      Ask
    </button>
  ),
}));

vi.mock('#components/ChatBot/RateLimitNotice', () => ({
  RateLimitNotice: () => <p>Sign in to ask more</p>,
}));

const approval = {
  tool: 'update_dictionary',
  input: { key: 'cta' },
  scope: 'organization:project:',
  summary: 'Renames the button',
  diff: '- old\n+ new',
};

const renderChat = () => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  const unmount = () => {
    flushSync(() => root.unmount());
    container.remove();
  };

  flushSync(() => root.render(<DashboardChatBot />));
  onTestFinished(unmount);

  return unmount;
};

const click = (name: string) =>
  flushSync(() => {
    fireEvent.click(screen.getByRole('button', { name }));
  });

/** Asks a question the assistant answers with a change to approve. */
const requestChange = () => {
  click('Ask');
  flushSync(() =>
    sendChat.mock.lastCall![0].onAction({ type: 'request_approval', approval })
  );
};

beforeEach(() => {
  userId = 'ada';
  userName = undefined;
  sendChat.mockReset();
});

it('shows the change and sends it back once approved', () => {
  renderChat();
  requestChange();

  expect(screen.getByText('Renames the button')).toBeTruthy();
  expect(screen.getByText('+ new')).toBeTruthy();
  expect(sendChat).toHaveBeenCalledOnce();

  click('Approve');

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(sendChat.mock.lastCall![0].approvedChange).toEqual({
    tool: approval.tool,
    input: approval.input,
    scope: approval.scope,
  });
});

it('sends nothing when the change is declined', () => {
  renderChat();
  requestChange();
  click('Decline');

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(sendChat).toHaveBeenCalledOnce();
  expect(screen.getByTestId('messages').textContent).toContain(
    'Change declined.'
  );
});

it('keeps the discussion of each account apart', () => {
  userId = 'grace';
  const unmount = renderChat();
  click('Ask');
  expect(screen.getByTestId('messages').textContent).toContain(
    'Rename the button'
  );
  unmount();

  userId = 'linus';
  renderChat();
  expect(screen.getByTestId('messages').textContent).toBe('Hello');
});

it('invites a demo visitor out of questions to sign in', () => {
  renderChat();
  click('Ask');
  expect(screen.queryByText('Sign in to ask more')).toBeNull();

  flushSync(() =>
    sendChat.mock.lastCall![1].onError(
      new Error('{"code":"RATE_LIMIT_EXCEEDED_UNAUTHENTICATED"}')
    )
  );

  expect(screen.getByText('Sign in to ask more')).toBeTruthy();
});

it('greets the user by first name', () => {
  userId = 'paul';
  userName = 'Paul Martin';
  renderChat();

  expect(screen.getByTestId('messages').textContent).toBe('Hello Paul');
});
