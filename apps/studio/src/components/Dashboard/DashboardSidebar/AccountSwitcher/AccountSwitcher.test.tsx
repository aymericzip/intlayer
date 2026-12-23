// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { AccountSwitcher } from './index';

type MutationState = { isPending: boolean; variables?: string };

const switchAccount = vi.fn();
const signOutAccount = vi.fn();
let signOutState: MutationState;

const interpolate =
  (prefix: string) =>
  ({ name }: { name: string }) => ({ value: `${prefix} ${name}` });

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    accountSwitcherAriaLabel: { value: 'Accounts' },
    activeAccountAriaLabel: { value: 'Active account' },
    switchingAccountAriaLabel: { value: 'Switching account' },
    addAccountTitle: { value: 'Add another account' },
    switchToAriaLabel: interpolate('Switch to'),
    signOutAriaLabel: interpolate('Sign out'),
  }),
}));

vi.mock('@intlayer/design-system/api', () => ({
  useUser: () => ({ user: { id: 'first' } }),
}));

vi.mock('#components/Link/Link', () => ({
  Link: ({ label }: { label: string; children?: ReactNode }) => (
    <a href="/">{label}</a>
  ),
}));

vi.mock('#hooks/useDeviceSessions', () => ({
  useDeviceSessions: () => ({
    data: [
      { token: 'one', user: { id: 'first', name: 'Ada', email: 'ada@x.io' } },
      { token: 'two', user: { id: 'second', name: 'Bob', email: 'bob@x.io' } },
    ],
  }),
  useSwitchDeviceSession: () => ({ isPending: false, mutate: switchAccount }),
  useRevokeDeviceSession: () => ({ ...signOutState, mutate: signOutAccount }),
}));

const renderSwitcher = () => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  flushSync(() => root.render(<AccountSwitcher />));

  onTestFinished(() => {
    flushSync(() => root.unmount());
    container.remove();
  });
};

beforeEach(() => {
  signOutState = { isPending: false };
  switchAccount.mockClear();
  signOutAccount.mockClear();
});

it('signs out the account of the row, without a native title', () => {
  renderSwitcher();
  const signOutButton = screen.getByRole('button', { name: 'Sign out Bob' });

  fireEvent.click(signOutButton);

  expect(signOutAccount).toHaveBeenCalledWith('two');
  expect(signOutButton.hasAttribute('title')).toBe(false);
});

it('shows the loader in the sign-out button while it is pending', () => {
  signOutState = { isPending: true, variables: 'two' };
  renderSwitcher();
  const signOutButton = screen.getByRole('button', { name: 'Sign out Bob' });
  const switchButton = screen.getByRole('button', { name: 'Switch to Bob' });

  expect(signOutButton.querySelector('[role="status"]')).not.toBeNull();
  expect(signOutButton.querySelector('.lucide-log-out')).toBeNull();
  expect(switchButton.querySelector('[role="status"]')).toBeNull();

  fireEvent.click(signOutButton);
  fireEvent.click(switchButton);

  expect(signOutAccount).not.toHaveBeenCalled();
  expect(switchAccount).not.toHaveBeenCalled();
});
