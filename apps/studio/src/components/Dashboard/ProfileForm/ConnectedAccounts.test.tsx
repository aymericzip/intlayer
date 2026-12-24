// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, screen } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ConnectedAccounts } from './ConnectedAccounts';

let accounts: { id: string; providerId: string }[] = [];

vi.mock('@intlayer/design-system/api', () => ({
  useListAccounts: () => ({ data: { data: accounts }, isPending: false }),
  useLinkSocial: () => ({ mutate: vi.fn() }),
  useUnlinkAccount: () => ({ mutate: vi.fn() }),
}));
vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({
    connectedAccountsTitle: 'Connected accounts',
    connectButton: { value: 'Connect' },
    connectMoreButton: { value: 'Connect more' },
    disconnectButton: { value: 'Disconnect' },
    providers: {},
  }),
}));
vi.mock('#hooks/useOAuthCallbackError.ts', () => ({
  useOAuthCallbackError: () => undefined,
}));
vi.mock('@intlayer/design-system/accordion', () => ({
  Accordion: ({
    children,
    label,
    isOpen,
    onToggle,
  }: {
    children: ReactNode;
    label: string;
    isOpen: boolean;
    onToggle: (isOpen: boolean) => void;
  }) => (
    <div>
      <button type="button" onClick={() => onToggle(!isOpen)}>
        {label}
      </button>
      {children}
    </div>
  ),
}));
vi.mock('@intlayer/design-system/button', () => ({
  Button: ({ label }: { label: string }) => (
    <button type="button">{label}</button>
  ),
}));

const renderConnectedAccounts = () => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() => root.render(<ConnectedAccounts />));
};

const isFolded = (providerName: string) =>
  screen.getByText(providerName).closest('ul')?.hasAttribute('inert');

beforeEach(() => {
  accounts = [];
});

it('lists every provider when none is linked', () => {
  // An email and password account is not a provider
  accounts = [{ id: '1', providerId: 'credential' }];
  renderConnectedAccounts();

  expect(isFolded('Google')).toBe(false);
  expect(screen.queryByText('Connect more')).toBeNull();
});

it('folds the other providers once one is linked', () => {
  accounts = [{ id: '1', providerId: 'github' }];
  renderConnectedAccounts();

  expect(isFolded('GitHub')).toBe(false);
  expect(isFolded('Google')).toBe(true);

  flushSync(() => fireEvent.click(screen.getByText('Connect more')));
  expect(isFolded('Google')).toBe(false);
});
