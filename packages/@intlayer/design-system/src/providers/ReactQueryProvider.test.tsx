import { afterEach, describe, expect, it, vi } from 'bun:test';
import { useMutation } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { FC } from 'react';

const track = vi.fn();
const toast = vi.fn();

vi.mock('react-intlayer/analytics', () => ({ useTracker: () => ({ track }) }));
vi.mock('../components/Toaster', () => ({ useToast: () => ({ toast }) }));

import { ReactQueryProvider } from './ReactQueryProvider';

type SignupButtonProps = { signUp: () => Promise<unknown> };

const SignupButton: FC<SignupButtonProps> = ({ signUp }) => {
  const { mutate, status } = useMutation({
    mutationFn: signUp,
    meta: { signal: 'signup' },
  });

  return (
    <button type="button" onClick={() => mutate()}>
      {status}
    </button>
  );
};

const clickSignup = async (
  signUp: SignupButtonProps['signUp'],
  status: string
) => {
  render(
    <ReactQueryProvider>
      <SignupButton signUp={signUp} />
    </ReactQueryProvider>
  );
  fireEvent.click(screen.getByRole('button'));
  await waitFor(() =>
    expect(screen.getByRole('button').textContent).toBe(status)
  );
};

describe('ReactQueryProvider signals', () => {
  afterEach(() => track.mockClear());

  it('tracks the signal of a mutation that succeeds', async () => {
    await clickSignup(async () => ({ data: {} }), 'success');
    expect(track.mock.calls).toEqual([['signup']]);
  });

  it('tracks nothing when the answer carries an error', async () => {
    await clickSignup(async () => ({ error: { code: 'REFUSED' } }), 'success');
    expect(track).not.toHaveBeenCalled();
  });

  it('tracks nothing when the request fails', async () => {
    await clickSignup(() => Promise.reject(new Error('Network')), 'error');
    expect(track).not.toHaveBeenCalled();
  });
});
