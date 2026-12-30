// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ComponentProps } from 'react';

const state = { isVisible: true, isDemo: false, isPending: false };
const answerStarPrompt = vi.fn();
const useGetStarPrompt = vi.fn((_options?: { enabled?: boolean }) => ({
  data: { isVisible: state.isVisible },
}));

const text = (value: string) => Object.assign([value], { value });

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    message: text('Message'),
    star: { text: text('Star'), label: text('Star Intlayer') },
    dismiss: text('Hide'),
  }),
}));
vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session: { isDemo: state.isDemo } }),
  useGetStarPrompt,
  useAnswerStarPrompt: () => ({
    mutate: answerStarPrompt,
    isPending: state.isPending,
  }),
}));
vi.mock('#components/Link/Link', () => ({
  Link: ({
    to,
    label,
    onClick,
    children,
  }: ComponentProps<'a'> & {
    to: string;
    label: string;
  }) => (
    <a href={to} aria-label={label} onClick={onClick}>
      {children}
    </a>
  ),
}));

const { StarPromptBanner } = await import('.');

beforeEach(() => {
  Object.assign(state, { isVisible: true, isDemo: false, isPending: false });
  vi.clearAllMocks();
});

afterEach(cleanup);

it('links to the repository and remembers the click', () => {
  render(<StarPromptBanner />);

  const link = screen.getByRole('link', { name: 'Star Intlayer' });
  expect(link.getAttribute('href')).toBe(
    'https://github.com/aymericzip/intlayer'
  );

  fireEvent.click(link);
  expect(answerStarPrompt).toHaveBeenCalledWith({ answer: 'clicked' });
});

it('remembers the dismissal', () => {
  render(<StarPromptBanner />);

  fireEvent.click(screen.getByRole('button', { name: 'Hide' }));
  expect(answerStarPrompt).toHaveBeenCalledWith({ answer: 'dismissed' });
});

it('shows nothing while the answer is saved, or when the backend says so', () => {
  state.isPending = true;
  const { rerender } = render(<StarPromptBanner />);
  expect(screen.queryByRole('link')).toBeNull();

  Object.assign(state, { isPending: false, isVisible: false });
  rerender(<StarPromptBanner />);
  expect(screen.queryByRole('link')).toBeNull();
});

it('asks nothing on the demo account', () => {
  state.isDemo = true;
  render(<StarPromptBanner />);

  expect(useGetStarPrompt).toHaveBeenLastCalledWith({ enabled: false });
  expect(screen.queryByRole('link')).toBeNull();
});
