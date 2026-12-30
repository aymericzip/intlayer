// @vitest-environment jsdom
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, within } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { IntlayerProvider } from 'react-intlayer';

const ada = { id: 'user-1', name: 'Ada', email: 'ada@example.org' };
const alan = { id: 'user-2', name: 'Alan', email: 'alan@example.org' };
const switchDeviceSession = vi.fn();
const onConfirm = vi.fn();

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session: { user: ada, session: { id: 'session-1' } } }),
  useSelectOrganization: () => ({ mutate: vi.fn() }),
}));

vi.mock('#hooks/useDeviceSessions', () => ({
  useDeviceSessions: () => ({
    data: [
      { token: 'token-1', user: ada },
      { token: 'token-2', user: alan },
    ],
  }),
  useSwitchDeviceSession: () => ({
    mutate: switchDeviceSession,
    isPending: false,
  }),
}));

const { CliAccountSelector } = await import('./CliAccountSelector');
const { CliCommandPanel } = await import('./CliCommandPanel');

// Steps after the account, not displayed here
vi.mock('#components/Dashboard/OrganizationForm/OrganizationList', () => ({
  OrganizationList: () => null,
}));
vi.mock('#components/Dashboard/ProjectForm/ProjectList', () => ({
  ProjectList: () => null,
}));
vi.mock('../SignIn', () => ({ SignInForm: () => null }));
vi.mock('./CliContext', () => ({ CliContext: () => null }));
vi.mock('./CliCredentialSelector', () => ({
  CliCredentialSelector: () => null,
}));
vi.mock('./CliProjectQuickCreate', () => ({
  CliProjectQuickCreate: () => null,
}));

const { CliLoginFlow } = await import('./CliLoginFlow');

const renderPanel = (panel: ReactNode) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    flushSync(() => root.unmount());
    container.remove();
  });
  flushSync(() =>
    root.render(<IntlayerProvider locale="en">{panel}</IntlayerProvider>)
  );

  return within(container);
};

beforeEach(() => {
  onConfirm.mockClear();
  switchDeviceSession.mockClear();
});

describe('CLI account selector', () => {
  const renderSelector = () =>
    renderPanel(
      <CliAccountSelector onConfirm={onConfirm} onUseAnotherAccount={vi.fn()} />
    );

  it('confirms the active account with Enter from anywhere', () => {
    const screen = renderSelector();
    const button = screen.getByLabelText('Continue as Ada');

    expect(button.getAttribute('aria-keyshortcuts')).toBe('Enter');
    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('leaves Enter to the focused account, and ignores a held key', () => {
    const screen = renderSelector();

    fireEvent.keyDown(screen.getByLabelText('Switch to Alan'), {
      key: 'Enter',
    });
    fireEvent.keyDown(document.body, { key: 'Enter', repeat: true });
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('switches to another account', () => {
    const screen = renderSelector();

    fireEvent.click(screen.getByLabelText('Switch to Alan'));
    expect(switchDeviceSession).toHaveBeenCalledWith('token-2');
  });
});

describe('CLI login flow', () => {
  it('shows a loader until its buttons work', () => {
    const page = (
      <IntlayerProvider locale="en">
        <CliLoginFlow port="1234" />
      </IntlayerProvider>
    );
    const serverMarkup = renderToString(page);

    expect(serverMarkup).toContain('role="status"');
    expect(serverMarkup).not.toContain('Continue as');

    const screen = renderPanel(<CliLoginFlow port="1234" />);
    flushSync(() => {
      fireEvent.click(screen.getByLabelText('Continue as Ada'));
    });
    expect(screen.queryByLabelText('Continue as Ada')).toBeNull();
    expect(screen.getByText('Select Organization')).toBeTruthy();
  });
});

describe('CLI page without a port', () => {
  it('shows the command to run', () => {
    const screen = renderPanel(
      <CliCommandPanel command="npx intlayer login" />
    );

    expect(screen.getByText('Start from your terminal')).toBeTruthy();
    expect(screen.getByText('npx intlayer login')).toBeTruthy();
  });
});
