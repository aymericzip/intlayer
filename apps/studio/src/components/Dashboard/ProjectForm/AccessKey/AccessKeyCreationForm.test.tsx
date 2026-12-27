// @vitest-environment jsdom
import { beforeEach, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, waitFor } from '@testing-library/dom';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { IntlayerProvider } from 'react-intlayer';
import { AccessKeyCreationForm } from './AccessKeyCreationForm';

const addNewAccessKey = vi.fn();
const session = {
  permissions: ['dictionary:read'],
  project: { id: 'project', oAuth2Access: [] },
};

vi.mock('@intlayer/design-system/api', () => ({
  useSession: () => ({ session }),
  useAddNewAccessKey: () => ({ mutate: addNewAccessKey, isPending: false }),
}));
vi.mock('./AccessKeyPermissionTable', () => ({
  AccessKeyPermissionTable: () => null,
}));

beforeEach(() => {
  addNewAccessKey.mockReset();
});

/** Fills the form in, then submits it. */
const submitForm = (allowedIpAddresses?: string): HTMLElement => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    flushSync(() => root.unmount());
    container.remove();
  });
  flushSync(() =>
    root.render(
      <IntlayerProvider locale="en">
        <AccessKeyCreationForm onAccessKeyCreated={vi.fn()} />
      </IntlayerProvider>
    )
  );

  const fill = (name: string, value: string) =>
    flushSync(() => {
      fireEvent.change(container.querySelector(`[name="${name}"]`)!, {
        target: { value },
      });
    });

  fill('name', 'production');
  if (allowedIpAddresses !== undefined) {
    fill('allowedIpAddresses', allowedIpAddresses);
  }
  flushSync(() => {
    fireEvent.submit(container.querySelector('form')!);
  });

  return container;
};

it.each([[undefined], [' \n ']])(
  'creates an unrestricted key when no address is given (%p)',
  async (allowedIpAddresses) => {
    submitForm(allowedIpAddresses);

    await waitFor(() => expect(addNewAccessKey).toHaveBeenCalledTimes(1));
    expect(addNewAccessKey.mock.calls[0]?.[0].allowedIpAddresses).toBeNull();
  }
);

it('sends the addresses of a restricted key', async () => {
  submitForm('203.0.113.7\n198.51.100.0/24');

  await waitFor(() => expect(addNewAccessKey).toHaveBeenCalledTimes(1));
  expect(addNewAccessKey.mock.calls[0]?.[0].allowedIpAddresses).toEqual([
    '203.0.113.7',
    '198.51.100.0/24',
  ]);
});

it('refuses an invalid address', async () => {
  const container = submitForm('example.com');

  await waitFor(() =>
    expect(container.textContent).toContain('Enter valid IP addresses')
  );
  expect(addNewAccessKey).not.toHaveBeenCalled();
});
