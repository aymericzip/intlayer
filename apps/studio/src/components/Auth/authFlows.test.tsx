// @vitest-environment jsdom
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, waitFor, within } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';

type AuthResult = {
  data?: unknown;
  error?: { code?: string; status?: number } | null;
};

const createMutation = () => ({
  mutate: vi.fn(),
  mutateAsync: vi.fn(async (_input: unknown): Promise<AuthResult> => ({})),
  isPending: false,
});

const verifyBackupCode = createMutation();
const resetPassword = createMutation();
const askResetPassword = createMutation();
const listAccounts = {
  data: { data: [] as { providerId: string }[] },
  isPending: false,
};
const completeSignIn = vi.fn(async () => {});
const goToAuthPage = vi.fn();
const user = { id: 'user-1', email: 'ada@example.org' };

vi.mock('@intlayer/design-system/api', () => ({
  useVerifyBackupCode: () => verifyBackupCode,
  useVerifyTotp: createMutation,
  useSignInSocial: createMutation,
  useResetPassword: () => resetPassword,
  useAskResetPassword: () => askResetPassword,
  useChangePassword: createMutation,
  useListAccounts: () => listAccounts,
  useSession: () => ({ session: null }),
  useUser: () => ({ user }),
}));

vi.mock('#hooks/useLocalizedNavigate.ts', () => ({
  useLocalizedNavigate: () => vi.fn(),
}));

vi.mock('#hooks/useAuthNavigation', () => ({
  useAuthNavigation: () => ({
    email: user.email,
    targetUrl: '/',
    goToAuthPage,
    completeSignIn,
  }),
}));

const { AlternativeLoginMethods } = await import('./AlternativeLoginMethods');
const { TotpForm } = await import('./TotpForm');
const { DefinePasswordForm } = await import('./DefinePassword');
const { AskResetPasswordForm } = await import('./AskResetPassword');
const { ChangePasswordForm } = await import('./ChangePassword');

const renderPanel = (panel: ReactNode) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() =>
    root.render(<IntlayerProvider locale="en">{panel}</IntlayerProvider>)
  );

  const screen = within(container);
  const getInput = (name: string) =>
    container.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;

  return {
    screen,
    click: (name: string) =>
      flushSync(() => {
        fireEvent.click(screen.getByLabelText(name));
      }),
    type: (name: string, value: string) =>
      flushSync(() => {
        fireEvent.change(getInput(name), { target: { value } });
      }),
    getInput,
  };
};

beforeEach(() => {
  completeSignIn.mockClear();
  goToAuthPage.mockClear();
  askResetPassword.mutateAsync.mockClear();
});

describe('more login options', () => {
  it('keeps the options out of reach until unfolded', () => {
    const { screen, click } = renderPanel(
      <AlternativeLoginMethods
        onSelectSSO={vi.fn()}
        onSelectMagicLink={vi.fn()}
      />
    );

    expect(screen.getByText('or').closest('[inert]')).toBeTruthy();
    click('Show more login options');
    expect(screen.getByText('or').closest('[inert]')).toBeNull();
  });
});

describe('two-factor sign-in', () => {
  it('stays on the page on a wrong backup code, then signs in', async () => {
    verifyBackupCode.mutateAsync.mockResolvedValueOnce({
      error: { code: 'INVALID_BACKUP_CODE' },
    });
    const { screen, click, type } = renderPanel(<TotpForm />);

    click('Use a backup code');
    type('code', 'wrong');
    click('Verify');
    await waitFor(() =>
      expect(verifyBackupCode.mutateAsync).toHaveBeenCalledTimes(1)
    );
    await waitFor(() =>
      expect(screen.getByLabelText<HTMLButtonElement>('Verify').disabled).toBe(
        false
      )
    );
    expect(completeSignIn).not.toHaveBeenCalled();

    type('code', 'right');
    click('Verify');
    await waitFor(() => expect(completeSignIn).toHaveBeenCalledTimes(1));
  });
});

describe('password reset', () => {
  it('offers a new link when the token is missing', () => {
    const { screen, click } = renderPanel(<DefinePasswordForm />);

    expect(screen.getByText('This link no longer works')).toBeTruthy();
    click('Get a new link');
    expect(goToAuthPage).toHaveBeenCalledWith('/auth/password/ask-reset');
  });

  it('does not announce a success when the link has expired', async () => {
    resetPassword.mutateAsync.mockResolvedValueOnce({
      error: { code: 'INVALID_TOKEN' },
    });
    const { screen, type, click } = renderPanel(
      <DefinePasswordForm token="token" />
    );

    type('newPassword', 'long-enough');
    click('Click to change password');

    await waitFor(() =>
      expect(screen.getByText('This link no longer works')).toBeTruthy()
    );
    expect(screen.queryByText('Password changed')).toBeNull();
  });

  it('tells where the link was sent, and waits before another one', async () => {
    const { screen, click } = renderPanel(<AskResetPasswordForm />);

    click('Click to send recovery email');

    await waitFor(() =>
      expect(screen.getByText('Check your inbox')).toBeTruthy()
    );
    expect(screen.getByText(user.email)).toBeTruthy();
    expect(
      screen.getByLabelText<HTMLButtonElement>('Send again').disabled
    ).toBe(true);
  });
});

describe('password change', () => {
  it('asks for the current password of an account that has one', () => {
    listAccounts.data = { data: [{ providerId: 'credential' }] };
    const { getInput } = renderPanel(<ChangePasswordForm />);

    expect(getInput('currentPassword')).toBeTruthy();
  });

  it('emails a link to an account created with a provider', async () => {
    listAccounts.data = { data: [{ providerId: 'github' }] };
    const { getInput, click, screen } = renderPanel(<ChangePasswordForm />);

    expect(getInput('currentPassword')).toBeNull();
    click('Email me a link');

    await waitFor(() => expect(screen.getByRole('status')).toBeTruthy());
    expect(askResetPassword.mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ email: user.email })
    );
  });
});
