// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { cleanup, render, waitFor } from '@testing-library/react';
import { IntlayerProvider } from 'react-intlayer';

const login = vi.fn();
const revalidateSession = vi.fn();
const eventSources: FakeEventSource[] = [];

class FakeEventSource {
  onmessage: ((event: { data: string }) => void) | null = null;
  close = vi.fn();

  constructor() {
    eventSources.push(this);
  }
}

vi.mock('@intlayer/design-system/api', () => ({
  useLogin: () => ({ mutateAsync: login }),
  useSendVerificationEmail: () => ({ mutate: vi.fn(), isPending: false }),
  useSession: () => ({ revalidateSession }),
}));

vi.mock('./waitForSession', () => ({
  waitForSession: async (readSession: () => Promise<unknown>) =>
    Boolean(await readSession()),
}));

const { VerifyEmail } = await import('./VerifyEmail');

const credentials = { email: 'ada@example.org', password: 'long-enough' };

const renderAndVerify = () => {
  const onVerified = vi.fn();
  render(
    <IntlayerProvider locale="en">
      <VerifyEmail {...credentials} userId="user-1" onVerified={onVerified} />
    </IntlayerProvider>
  );
  eventSources
    .at(-1)
    ?.onmessage?.({ data: JSON.stringify({ status: 'verified' }) });

  return onVerified;
};

describe('VerifyEmail', () => {
  const originalEventSource = globalThis.EventSource;

  beforeEach(() => {
    globalThis.EventSource = FakeEventSource as unknown as typeof EventSource;
    login.mockReset();
    revalidateSession.mockReset();
  });

  afterEach(() => {
    cleanup();
    globalThis.EventSource = originalEventSource;
  });

  it('signs in here when the link was opened on another device', async () => {
    revalidateSession.mockResolvedValue(null);
    login.mockResolvedValue({ data: { user: { id: 'user-1' } } });
    const onVerified = renderAndVerify();

    await waitFor(() => expect(onVerified).toHaveBeenCalledWith(true));
    expect(login).toHaveBeenCalledWith(credentials);
  });

  it('keeps the session opened by the link in this browser', async () => {
    revalidateSession.mockResolvedValue({ user: { id: 'user-1' } });
    const onVerified = renderAndVerify();

    await waitFor(() => expect(onVerified).toHaveBeenCalledWith(true));
    expect(login).not.toHaveBeenCalled();
  });

  it('falls back to the sign-in page when signing in fails', async () => {
    revalidateSession.mockResolvedValue(null);
    login.mockResolvedValue({ data: null, error: { status: 401 } });
    const onVerified = renderAndVerify();

    await waitFor(() => expect(onVerified).toHaveBeenCalledWith(false));
  });
});
